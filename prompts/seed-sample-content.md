# Implementation prompt: lock in the sample content seed

## Goal

The user asked for sample content in Sanity: a handful of instructors and categories, and at least 10 programming, development and AI courses with modules and lessons. They want the relations consistent, so each module's totals equal the sum of its lessons and each course's equal the sum of its modules. The catalog and cross-course search should have real data to work with.

That content already exists and is live. `studio/scripts/seed/seed.ndjson` (141 documents) was imported into `production` in the previous task (`prompts/seed-schema-alignment.md`). The user chose to **keep it unchanged and lock it in**:

1. Commit the seed files, which are still untracked, so `npm run seed` works on a fresh clone.
2. Add a repeatable integrity check that proves the relations and sums hold, both in the file and in the live dataset.

Out of scope: new or changed content, the dead YouTube video on `practical-web-security-sql-injection`, video documents and transcript ingestion (§9), and any web change.

## Skills and docs read

- `AGENTS.md` §2, §7 (content coherent top to bottom), §8 (module is an embedded object; lessons are referenced in order; numbering and totals are derived, not stored), §13.
- `sanity-migration` `SKILL.md`: use deterministic, repeatable scripts, and don't call a migration done without count, sample and reference checks.
- `sanity-best-practices` (from the previous prompt): `sanity exec --with-user-token` with `getCliClient` for scripts that use the CLI's auth.

## What I inspected

- **Seed file:** 6 categories, 5 instructors, 10 courses, 120 lessons. Each course has 4 modules of 3 lessons, so 40 modules in total. Module titles match their lessons' topics (e.g. "Data Fetching and Caching" holds caching lessons).
- **Integrity, checked offline:** every `category`, `instructor` and lesson `_ref` resolves. Each lesson is referenced by exactly one module, with no orphans and no sharing. Every lesson has a positive `duration` (187 to 2156 s) and a thumbnail. There are 120 unique YouTube URLs.
- **`videos.json`:** maps each lesson slug to its YouTube id, title, channel and `duration`. All 120 durations equal the lesson's `duration`.
- **No stored totals:** courses and modules hold no duration or lesson count. `lib/sanity/queries.ts:37-39` derives `moduleCount`, `lessonCount` and `durationSeconds` with `count()` and `math::sum()`. So "module equals the sum of its lessons" holds by construction, as long as every referenced lesson resolves and has a duration. `math::sum` silently skips nulls, which is why the check has to look for them.
- **Live `production`:** 141 content documents. For all 10 courses, `math::sum(modules[].lessons[]->duration)` equals the sum of the per-module sums (e.g. Next.js App Router in Depth: 7169 s), and every course has `lessonCount` 12.
- **`studio/package.json`** already has `seed`. It also carries the user's uncommitted `sanity` / `@sanity/vision` 6.28.2 bump, which stays uncommitted.
- `studio/tsconfig.json` includes `**/*.ts`, so a TypeScript check script gets type checked by `npm run typecheck`.

## Decisions

1. **Commit `studio/scripts/seed/seed.ndjson` and `videos.json` as they are.** No content edits.
2. **Add `studio/scripts/seed/check.ts`**, run with `sanity exec scripts/seed/check.ts --with-user-token`, exposed as `npm run seed:check`. It reads the files and queries the dataset from `sanity.cli.ts` with `getCliClient({apiVersion: '2025-08-15'})`. It is read-only. It prints a one-line summary per check and exits 1 on any failure.
3. **File checks** (`seed.ndjson`, `videos.json`):
   - Counts by type: ≥ 10 courses, ≥ 3 instructors, ≥ 3 categories.
   - `_id` unique, and `slug.current` unique per type.
   - Every course has ≥ 1 module, every module has ≥ 1 lesson, and every module item has a `_key`.
   - Every `category`, `instructor` and lesson `_ref` resolves to a document of the right type.
   - Each lesson is referenced by exactly one module: no orphans, no reuse.
   - Every lesson `duration` is a positive integer and equals `videos.json[slug].duration`.
4. **Live checks** (`production`, published documents only):
   - The set of content `_id`s equals the file's.
   - Per course, from GROQ: `count(modules[].lessons[])` equals the sum of the per-module `count(lessons)`, and also equals `count(modules[].lessons[]->_id)`, so no dangling refs. `math::sum(modules[].lessons[]->duration)` equals the sum of the per-module `math::sum(lessons[]->duration)`, and also equals the total computed from the file.
5. **No stored totals are added.** Derived totals can't drift, and §8 says derived numbers aren't stored.

## Files

- Add: `studio/scripts/seed/seed.ndjson`, `studio/scripts/seed/videos.json` (existing, untracked), `studio/scripts/seed/check.ts`.
- Edit: `studio/package.json`, adding the `seed:check` script line only.

## Security considerations

- `--with-user-token` uses the developer's CLI login inside `sanity exec`. No token is written to disk, env or the repo.
- The check is read-only: it makes no mutations and does no import.
- The seed contains public YouTube URLs and thumbnails, made-up instructor names, and no personal data or secrets.

## Acceptance criteria

- `npm run seed:check` in `studio/` passes every file and live check and exits 0.
- Breaking a ref in a scratch copy makes it exit 1 with a readable message. Verified by pointing the script at a temp copy via an env override, `SEED_FILE`, and the copy is never committed.
- `npm run typecheck` in `studio/` passes.
- `git status` afterwards shows only the user's version bump and `package-lock.json` as uncommitted.

## Checks to run

- `studio/`: `npm run typecheck`, `npm run seed:check`, plus the negative test above.
- Web: no web files change, so no build. Running `npm run lint` at the root confirms nothing regressed.

## Commits

Micro commits, no AI attribution:

1. `chore(studio): add sample content seed files`
2. `feat(studio): add seed integrity check` (`check.ts` and the `seed:check` line, committed without the version bump)

## Manual test steps

1. `cd studio && npm run seed:check`. Each check prints `ok`, with counts of 6 categories, 5 instructors, 10 courses, 40 modules and 120 lessons.
2. Open `http://localhost:3333/structure` → Courses → any course. It has 4 modules of 3 lessons each.
3. Run `npm run dev` at the repo root and open `http://localhost:3000`. The 10 course tiles each show a duration matching the `seed:check` totals (e.g. Next.js App Router in Depth: 7169 s ≈ 2h 0m).

## Implementation notes (added after building)

- Results: `npm run seed:check` passed all 9 checks (7 file, 2 live) and exited 0. `studio` typecheck and root lint passed.
- Negative test: a scratch copy with one dangling lesson ref and one zero duration failed 4 checks with readable messages and exited 1. The copy lived outside the repo.
- `package.json` was committed with only the `seed:check` line. The user's `sanity`/`@sanity/vision` 6.28.2 bump and `package-lock.json` stay uncommitted.
- Open: lesson `practical-web-security-sql-injection` still has a dead YouTube video (`AOXMDbc11AE`). The check doesn't catch it, because it doesn't call YouTube.
