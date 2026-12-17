# Implementation prompt: align the Studio schema and web queries to the provided seed

## Goal

The `production` dataset now holds exactly the 141 documents from `studio/scripts/seed/seed.ndjson`. They were imported with the Sanity CLI on 2026-12-17 and their counts verified. The seed was written against different field names and shapes than the current Studio schema, though, so `sanity documents validate` fails 135 of the 141 documents. The user chose to treat **the seed as the source of truth**: change the Studio schema and the web GROQ and data layer to fit it. Do **not** edit `seed.ndjson` or `videos.json`.

Done means: every document validates with no errors, the Studio shows all fields, and the home page lists all 10 seeded courses with durations and icons.

Out of scope: building the course, lesson or instructor pages; rendering outcome icons, the bio or expertise in the UI; video documents and ingestion; the dead YouTube video (see Assumptions).

## Skills and docs read

- `AGENTS.md` §2, §5, §7, §8 (fixed fields: course popular flag, lesson poster or thumbnail, duration, free preview flag; instructor expertise and bio), §12, §13.
- `sanity-best-practices`: `SKILL.md` (go-ahead needed for `sanity deploy` and deletes, not for schema deploys), `references/schema.md` (§2 define* helpers, §7 deprecation pattern, §8 array validation with `unique()`).
- Previous prompt `prompts/sanity-content-model.md`, which defined the current field names. This prompt supersedes those names.

## Code and project inspected

- `sanity documents validate --dataset production` reports 135 documents with errors. Every mismatch:

  | Type | Seed has | Schema has |
  |---|---|---|
  | lesson ×120 | `thumbnail` (image + alt) | `poster` |
  | lesson ×120 | `duration` (seconds, integer) | `durationSeconds` (required) |
  | lesson ×120 | `freePreview` | `isFreePreview` |
  | course ×10 | `popular` | `isPopular` |
  | course ×10 | no `icon` | `icon` (required image) |
  | course ×10 | outcome icons `layers, workflow, gauge, rocket, sparkles, shield, puzzle, code` | `OUTCOME_ICONS` list of 10 other keys |
  | instructor ×5 | `expertise: string[]` (e.g. `["React","Next.js",…]`) | `expertise: string`, required, max 80 |
  | instructor ×5 | `bio`: Portable Text, `normal` blocks only | `bio: text` |

  Categories validate. Lesson `notes` (normal and h2 blocks) and `resources` (`type: "link"`) already fit.
- The query `count(*[defined(durationSeconds)||defined(poster)||defined(isFreePreview)||defined(isPopular)||defined(icon)])` returns `0`. No document holds the old fields, so a direct rename loses no data, and §7's deprecation pattern isn't needed.
- Web: `lib/sanity/queries.ts` reads `isPopular`, `icon`, `durationSeconds`, `isFreePreview` and `poster`. `lib/courses.ts:35` drops any course whose `icon.src` is null, so **the home page currently renders no courses**. `lib/lessons.ts` maps `isFreePreview`. Only `app/(site)/page.tsx` consumes these today. The course, lesson and instructor pages don't exist yet.
- `components/ui/icons.tsx` has no icons for the seed's outcome keys. That doesn't matter yet, because no page renders outcomes.
- `studio/seed/seed.ts` and `fixture.ts` (the old 3-course fixture, run by `npm run seed`) write the old field names and upload icons from `public/courses`.
- `next.config.ts` `remotePatterns` already allows this project's `cdn.sanity.io` images.

## Decisions

1. **Rename schema fields to the seed's names.** Lesson: `poster` → `thumbnail`, `durationSeconds` → `duration`, `isFreePreview` → `freePreview`. Course: `isPopular` → `popular`. Keep the titles, descriptions, validation and groups as they are, only renamed. Update the `preview` selections to match.
2. **Course `icon` becomes optional.** Keep the field so authors can still add a logo. In GROQ, fall back to a square crop of `coverImage` when there's no icon: `coalesce(icon.asset->url, coverImage.asset->url + "?w=160&h=160&fit=crop&auto=format")`, with the alt text falling back the same way. The course preview's `media` falls back to `coverImage`. `toCourseSummary` keeps dropping a course with neither image.
3. **Extend `OUTCOME_ICONS`** with the seed's 8 keys (`layers, workflow, gauge, rocket, sparkles, shield, puzzle, code`) and keep the existing 10. The page that renders outcomes adds the matching web icons when it's built.
4. **Instructor `expertise` becomes `array` of `string`**, `options: {layout: 'tags'}`, validated `required().min(1).unique()` with `max(6)` as a warning. **`bio` becomes `richText`**, reusing the existing Portable Text type.
5. **Web GROQ uses the schema names.** The derived course total keeps its alias, `"durationSeconds": math::sum(modules[].lessons[]->duration)`. The ordering becomes `coalesce(popular, false)`. The lib layer's public shape stays stable where components already use it (`CourseSummary.isPopular`, `durationMinutes`), mapped from the new names, so component files don't change.
6. **Replace the old fixture seed.** Delete `studio/seed/` and point the `seed` npm script at the provided file: `sanity dataset import scripts/seed/seed.ndjson --replace --allow-failing-assets`. That leaves one seed path, and it matches the data that's actually live.
7. **Regenerate TypeGen** (`npm run typegen` in `studio/`) and commit `studio/schema.json` and `sanity.types.ts`.

## Assumptions

- Until icons are uploaded, the seed's cover images are random `picsum.photos` pictures, so course tiles show a photo crop rather than a logo. That's a visual change from the design until real icons are added.
- The lesson `practical-web-security-sql-injection` keeps its dead YouTube URL (`AOXMDbc11AE`) and no thumbnail. Fixing it means changing the seed files, which needs the user.
- The seed's ids are slug-derived (e.g. `course.nextjs-app-router-in-depth`). The skill prefers generated ids, but the seed files are fixed, so they stay.

## Requirements

- `studio/schemaTypes/documents/lesson.ts`, `course.ts`, `instructor.ts` and `objects/learning-outcome.ts` change as in Decisions 1–4.
- `lib/sanity/queries.ts`, `lib/courses.ts` and `lib/lessons.ts` use the new names (Decision 5).
- `studio/package.json`'s `seed` script changes and `studio/seed/` is removed (Decision 6).
- No change to the seed files, components or pages.

## Security considerations

- No token or env changes. Reads stay server-only through the existing client.
- The seed script keeps using the CLI user's auth. No token is written anywhere.

## Actions outside the repo (need your go-ahead, granted by approving this prompt)

- `npm run deploy-schema` in `studio/` (the Context MCP reads the deployed schema).
- `npm run deploy` in `studio/` to redeploy the hosted Studio with the new fields (AGENTS.md §12: the MCP needs a deployed Studio).

## Acceptance criteria

- `sanity documents validate --dataset production --level error` reports 0 errors.
- Studio at `http://localhost:3333/structure` shows a lesson's Thumbnail, Duration and Free preview filled, an instructor's expertise as tags and bio as rich text, and a course's outcome icons selected.
- The home page lists all 10 courses with a non-zero duration and a tile image.
- `git diff --stat -- studio/scripts/seed` is empty.

## Checks to run

- `studio/`: `npm run typecheck`, `npm run typegen`, `npx sanity documents validate --dataset production --yes --level error`, `npm run deploy-schema`, `npm run deploy`.
- Web (repo root): type check, lint, `next build` (queries and server modules change).

## Commits

Micro commits, no AI attribution:
1. `feat(studio): align lesson fields to seed`
2. `feat(studio): align course and outcome fields to seed`
3. `feat(studio): store instructor expertise as tags and bio as rich text`
4. `feat(data): read renamed seed fields in queries`
5. `chore(studio): seed from the provided NDJSON`
6. `chore: regenerate Sanity types`

## Manual test steps

1. Run `npm run dev` in `studio/` and open `http://localhost:3333/structure` (not `/studio`).
2. Open Lessons → "File-system routing and the app directory". The Video tab shows a thumbnail, 350 for Duration, and Free preview on.
3. Open Instructors → Mira Kovac. Expertise shows 4 tags and Bio shows two paragraphs.
4. Open Courses → Next.js App Router in Depth. No validation errors, and the What you'll learn icons show values.
5. Run `npm run dev` at the repo root and open `http://localhost:3000`. There are 10 course tiles, each with an image and a duration.

## Implementation notes (added after building)

- **Icon fallback uses the plain cover URL, not a `?w=…&fit=crop` URL.** `next.config.ts` builds `remotePatterns` from `new URL(...)`, which Next normalizes to `search: ''`, so `next/image` rejects any URL with a query string. Allowing all query strings is what the Next docs warn against. Instead, `CourseTile`'s image gets `object-cover`, which has no effect on a square logo. This is the one component change, against "no change to components" in Requirements.
- **`npm run typegen` was already broken** on `@sanity/cli` 8.39: `schemas extract` refuses to overwrite `schema.json` without `--force`. Added `--force` to the script, in the seed-script commit.
- `studio/package.json` also holds the user's uncommitted `sanity`/`@sanity/vision` 6.28.2 bump. Only the two script lines were committed. The bump and `package-lock.json` stay uncommitted.
- The `seed` script points at `scripts/seed/`, which is still untracked. Commit it, or the script fails on a fresh clone.
- Results: `sanity documents validate` shows 141 valid and 0 errors. The web type check, lint and `next build` pass. On the production build, the home page renders 10 tiles with durations (e.g. 2h 27m), and the cover image loads through `/_next/image` (200). The schema is deployed, and the Studio is deployed to https://vertex-academy.sanity.studio/.
