/**
 * Read-only integrity check for the sample content seed.
 *
 * Verifies the NDJSON seed on its own (counts, unique ids and slugs, resolving
 * references, one module per lesson, durations), then checks that the live
 * dataset holds the same documents and that course totals equal the sum of
 * their modules, which equal the sum of their lessons.
 *
 * Run from studio/: npm run seed:check
 * Override the seed file with SEED_FILE=/path/to/seed.ndjson.
 */
import {existsSync, readFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'

type Ref = {_ref: string}
type SeedImage = {_sanityAsset?: string; alt?: string}
type SeedModule = {_key?: string; title?: string; lessons?: Ref[]}
type SeedDoc = {
  _id: string
  _type: string
  slug?: {current?: string}
  title?: string
  duration?: unknown
  category?: Ref
  instructor?: Ref
  icon?: SeedImage
  modules?: SeedModule[]
}
type VideoEntry = {duration?: number}

const CONTENT_TYPES = ['category', 'instructor', 'course', 'lesson'] as const
const MIN_COUNTS: Record<string, number> = {course: 10, instructor: 3, category: 3}

const seedDir = resolve(process.cwd(), 'scripts/seed')
const seedFile = process.env.SEED_FILE ?? resolve(seedDir, 'seed.ndjson')
const videosFile = resolve(seedDir, 'videos.json')

const failures: string[] = []

function check(name: string, problems: string[]) {
  if (problems.length === 0) {
    console.log(`ok    ${name}`)
    return
  }
  console.log(`FAIL  ${name}`)
  for (const problem of problems.slice(0, 10)) console.log(`        - ${problem}`)
  if (problems.length > 10) console.log(`        … and ${problems.length - 10} more`)
  failures.push(name)
}

// ---------------------------------------------------------------- file checks

const docs: SeedDoc[] = readFileSync(seedFile, 'utf8')
  .split('\n')
  .filter((line) => line.trim())
  .map((line) => JSON.parse(line))
const videos: Record<string, VideoEntry> = JSON.parse(readFileSync(videosFile, 'utf8'))

const byId = new Map(docs.map((doc) => [doc._id, doc]))
const ofType = (type: string) => docs.filter((doc) => doc._type === type)
const courses = ofType('course')
const lessons = ofType('lesson')
const modules = courses.flatMap((course) => course.modules ?? [])

console.log(`Seed file: ${seedFile}`)
console.log(
  `  ${ofType('category').length} categories, ${ofType('instructor').length} instructors, ` +
    `${courses.length} courses, ${modules.length} modules, ${lessons.length} lessons\n`,
)

check(
  'file: minimum counts',
  Object.entries(MIN_COUNTS).flatMap(([type, min]) =>
    ofType(type).length >= min ? [] : [`${type}: ${ofType(type).length} < ${min}`],
  ),
)

const duplicates = (values: string[]) =>
  [...new Set(values.filter((value, i) => values.indexOf(value) !== i))]
check('file: unique _id', duplicates(docs.map((doc) => doc._id)).map((id) => `duplicate ${id}`))
check(
  'file: unique slug per type',
  CONTENT_TYPES.flatMap((type) =>
    duplicates(ofType(type).map((doc) => doc.slug?.current ?? `(missing slug on ${doc._id})`)).map(
      (slug) => `${type}: ${slug}`,
    ),
  ),
)

check(
  'file: courses have modules, modules have keyed lessons',
  courses.flatMap((course) => {
    if (!course.modules?.length) return [`${course._id} has no modules`]
    return course.modules.flatMap((mod, i) => {
      const where = `${course._id} module ${i + 1}`
      const problems: string[] = []
      if (!mod._key) problems.push(`${where} has no _key`)
      if (!mod.lessons?.length) problems.push(`${where} has no lessons`)
      for (const [j, lesson] of (mod.lessons ?? []).entries()) {
        if (!('_key' in lesson)) problems.push(`${where} lesson ${j + 1} has no _key`)
      }
      return problems
    })
  }),
)

function refProblem(from: string, ref: Ref | undefined, type: string) {
  if (!ref?._ref) return [`${from} is missing its ${type} reference`]
  const target = byId.get(ref._ref)
  if (!target) return [`${from} → ${ref._ref} does not exist`]
  if (target._type !== type) return [`${from} → ${ref._ref} is a ${target._type}, not a ${type}`]
  return []
}
check(
  'file: references resolve to the right type',
  courses.flatMap((course) => [
    ...refProblem(course._id, course.category, 'category'),
    ...refProblem(course._id, course.instructor, 'instructor'),
    ...(course.modules ?? []).flatMap((mod, i) =>
      (mod.lessons ?? []).flatMap((ref) => refProblem(`${course._id} module ${i + 1}`, ref, 'lesson')),
    ),
  ]),
)

const useCount = new Map<string, number>()
for (const mod of modules) {
  for (const ref of mod.lessons ?? []) useCount.set(ref._ref, (useCount.get(ref._ref) ?? 0) + 1)
}
check(
  'file: each lesson belongs to exactly one module',
  lessons.flatMap((lesson) => {
    const uses = useCount.get(lesson._id) ?? 0
    return uses === 1 ? [] : [`${lesson._id} is used by ${uses} modules`]
  }),
)

check(
  'file: lesson durations are positive and match videos.json',
  lessons.flatMap((lesson) => {
    const {duration} = lesson
    if (typeof duration !== 'number' || !Number.isInteger(duration) || duration <= 0) {
      return [`${lesson._id} has duration ${JSON.stringify(duration)}`]
    }
    const video = videos[lesson.slug?.current ?? '']
    if (!video) return [`${lesson._id} has no videos.json entry`]
    if (video.duration !== duration) {
      return [`${lesson._id}: ${duration}s in seed, ${video.duration}s in videos.json`]
    }
    return []
  }),
)

// Local `image@file://./x.svg` assets resolve next to the seed file, as `sanity dataset import` does.
check(
  'file: every course has an icon with alt text',
  courses.flatMap((course) => {
    const asset = course.icon?._sanityAsset
    if (!asset) return [`${course._id} has no icon`]
    const problems: string[] = []
    if (!course.icon?.alt?.trim()) problems.push(`${course._id} icon has no alt text`)
    const local = asset.match(/^image@file:\/\/(.+)$/)?.[1]
    if (local && !existsSync(resolve(dirname(seedFile), local))) {
      problems.push(`${course._id} icon file not found: ${local}`)
    }
    return problems
  }),
)

// ---------------------------------------------------------------- live checks

const client = getCliClient({apiVersion: '2025-08-15'})
const {dataset} = client.config()
console.log(`\nLive dataset: ${dataset}`)

const liveIds = await client.fetch<string[]>(
  `*[_type in $types && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]._id`,
  {types: [...CONTENT_TYPES]},
)
const fileIds = new Set(docs.filter((doc) => (CONTENT_TYPES as readonly string[]).includes(doc._type)).map((doc) => doc._id))
const liveSet = new Set(liveIds)
check('live: same content documents as the seed file', [
  ...[...fileIds].filter((id) => !liveSet.has(id)).map((id) => `missing live: ${id}`),
  ...liveIds.filter((id) => !fileIds.has(id)).map((id) => `not in seed: ${id}`),
])

type LiveCourse = {
  _id: string
  iconUrl: string | null
  lessonRefs: number
  resolvedLessons: number
  duration: number | null
  modules: {title: string; lessonRefs: number; duration: number | null}[]
}
const liveCourses = await client.fetch<LiveCourse[]>(`*[_type == "course" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{
  _id,
  "iconUrl": icon.asset->url,
  "lessonRefs": count(modules[].lessons[]),
  "resolvedLessons": count(modules[].lessons[]->_id),
  "duration": math::sum(modules[].lessons[]->duration),
  "modules": modules[]{title, "lessonRefs": count(lessons), "duration": math::sum(lessons[]->duration)}
}`)

const durationById = new Map(lessons.map((lesson) => [lesson._id, lesson.duration as number]))
check(
  'live: course totals equal the sum of modules, modules the sum of lessons',
  liveCourses.flatMap((course) => {
    const problems: string[] = []
    const mods = course.modules ?? []
    const moduleRefs = mods.reduce((sum, mod) => sum + mod.lessonRefs, 0)
    const moduleDuration = mods.reduce((sum, mod) => sum + (mod.duration ?? 0), 0)
    const fileDuration = (byId.get(course._id)?.modules ?? [])
      .flatMap((mod) => mod.lessons ?? [])
      .reduce((sum, ref) => sum + (durationById.get(ref._ref) ?? 0), 0)

    if (course.resolvedLessons !== course.lessonRefs) {
      problems.push(`${course._id}: ${course.lessonRefs - course.resolvedLessons} lesson refs do not resolve`)
    }
    if (moduleRefs !== course.lessonRefs) {
      problems.push(`${course._id}: ${course.lessonRefs} lessons, modules add up to ${moduleRefs}`)
    }
    if (moduleDuration !== course.duration) {
      problems.push(`${course._id}: ${course.duration}s total, modules add up to ${moduleDuration}s`)
    }
    if (fileDuration !== course.duration) {
      problems.push(`${course._id}: ${course.duration}s live, ${fileDuration}s in the seed file`)
    }
    return problems
  }),
)

check(
  'live: every course icon resolves to an asset',
  liveCourses.flatMap((course) => (course.iconUrl ? [] : [`${course._id} has no icon asset`])),
)

console.log(failures.length ? `\n${failures.length} check(s) failed.` : '\nAll checks passed.')
process.exit(failures.length ? 1 : 0)
