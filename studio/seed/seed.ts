/**
 * Seeds the sample fixture into the configured dataset.
 *
 *   npm run seed   (sanity exec seed/seed.ts --with-user-token)
 *
 * Uses your CLI login for this one run; no token is stored. Aborts if any
 * course, lesson, instructor or category already exists, so it never duplicates.
 */
import {randomUUID} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {resolve} from 'node:path'

import {getCliClient} from 'sanity/cli'

import {apiVersion} from '../env'
import {
  type CourseFixture,
  type LessonFixture,
  type NoteFixture,
  categories,
  courses,
  instructors,
} from './fixture'

const client = getCliClient({apiVersion})

const ICON_DIR = resolve(process.cwd(), '../public/courses')

const key = () => randomUUID().replace(/-/g, '').slice(0, 12)
const reference = (id: string) => ({_type: 'reference', _ref: id})
const slug = (current: string) => ({_type: 'slug', current})

/** One Portable Text block; `backtick` spans get the `code` decorator. */
function block([style, text]: NoteFixture) {
  const children = text
    .split('`')
    .map((part, index) => ({
      _type: 'span',
      _key: key(),
      text: part,
      marks: index % 2 === 1 ? ['code'] : [],
    }))
    .filter((span) => span.text.length > 0)
  return {_type: 'block', _key: key(), style, markDefs: [], children}
}

async function createLesson(lesson: LessonFixture) {
  const created = await client.create({
    _type: 'lesson',
    title: lesson.title,
    slug: slug(lesson.slug),
    durationSeconds: lesson.durationSeconds,
    isFreePreview: lesson.isFreePreview ?? false,
    keyPoints: lesson.keyPoints,
    notes: lesson.notes.map(block),
    proTip: lesson.proTip,
    resources: lesson.resources.map((resource) => ({_type: 'resource', _key: key(), ...resource})),
  })
  return created._id
}

async function createCourse(
  course: CourseFixture,
  ids: {instructors: Map<string, string>; categories: Map<string, string>},
) {
  const icon = await client.assets.upload('image', createReadStream(resolve(ICON_DIR, course.iconFile)), {
    filename: course.iconFile,
  })

  const modules = []
  for (const module of course.modules) {
    const lessonIds = []
    for (const lesson of module.lessons) lessonIds.push(await createLesson(lesson))
    modules.push({
      _type: 'module',
      _key: key(),
      title: module.title,
      summary: module.summary,
      lessons: lessonIds.map((id) => ({...reference(id), _key: key()})),
    })
  }

  const instructorId = ids.instructors.get(course.instructor)
  const categoryId = ids.categories.get(course.category)
  if (!instructorId || !categoryId) throw new Error(`Missing instructor or category for ${course.slug}`)

  return client.create({
    _type: 'course',
    title: course.title,
    slug: slug(course.slug),
    summary: course.summary,
    icon: {_type: 'image', asset: reference(icon._id), alt: course.iconAlt},
    level: course.level,
    price: course.price,
    isPopular: course.isPopular,
    instructor: reference(instructorId),
    category: reference(categoryId),
    learningOutcomes: course.learningOutcomes.map((outcome) => ({
      _type: 'learningOutcome',
      _key: key(),
      ...outcome,
    })),
    modules,
  })
}

async function main() {
  const existing = await client.fetch<number>(
    'count(*[_type in ["course", "lesson", "instructor", "category"]])',
  )
  if (existing > 0) {
    console.error(`Aborting: the dataset already has ${existing} content documents.`)
    process.exitCode = 1
    return
  }

  const categoryIds = new Map<string, string>()
  for (const category of categories) {
    const created = await client.create({
      _type: 'category',
      title: category.title,
      slug: slug(category.slug),
      description: category.description,
    })
    categoryIds.set(category.slug, created._id)
  }

  const instructorIds = new Map<string, string>()
  for (const instructor of instructors) {
    const created = await client.create({
      _type: 'instructor',
      name: instructor.name,
      slug: slug(instructor.slug),
      expertise: instructor.expertise,
      bio: instructor.bio,
    })
    instructorIds.set(instructor.slug, created._id)
  }

  for (const course of courses) {
    const created = await createCourse(course, {instructors: instructorIds, categories: categoryIds})
    console.log(`Created course ${created.title}`)
  }

  const counts = await client.fetch<Record<string, number>>(`{
    "courses": count(*[_type == "course"]),
    "lessons": count(*[_type == "lesson"]),
    "instructors": count(*[_type == "instructor"]),
    "categories": count(*[_type == "category"])
  }`)
  console.log('Seeded:', counts)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
