# Implementation prompt: add course logos to the seeded courses

## Goal

None of the 10 seeded courses has an `icon`. Course tiles therefore fall back to a square crop of the random stock cover photo (a laptop, a beach, a skyline). Give every seeded course a proper logo, in the seed files and in `production`, so the home page cards (and the future catalog and search cards) show course logos as in the design.

Out of scope:
- Web code changes. The tiles already prefer `icon` over the cover (`coalesce(icon.asset->url, coverImage.asset->url)`).
- Cover images, lessons and any other document.
- The course page hero, which keeps showing the cover image (see Needs your decision).

## Skills and docs read

- `AGENTS.md` §5 (Studio holds content; import content documents), §8 (course model), §13 (import content).
- `sanity-migration`: keep imports repeatable, re-import only what changed, and verify afterwards with counts and checks (`npm run seed:check`).
- `prompts/seed-sample-content.md` and `prompts/fix-sql-injection-video.md`: the seed files are the source of truth. Fixes edit them, then re-import only the affected documents with `--replace`.
- `prompts/vertex-home.md`: the existing icon decisions are a hand-authored Next.js tile, the Simple Icons (CC0) TypeScript tile, and the single-color Simple Icons Docker whale.
- `@sanity/cli` `dataset import` source and `@sanity/import`. For a `.ndjson` file, `assetsBase` is the file's folder, so `image@file://./logos/x.svg` resolves next to `seed.ndjson`.

## What I inspected

- `studio/schemaTypes/documents/course.ts`: `icon` is an image that accepts SVG, PNG and WebP, with a required `alt` (warning level). Its description reads "Course logo shown on course tiles and search results. SVG or PNG, square."
- `studio/scripts/seed/seed.ndjson`: 10 course lines with `icon: null` and a `coverImage` from picsum.
- `public/courses/`: `nextjs.svg`, `typescript.svg` and `docker.svg` from the home page work. They are not referenced by the seed.
- Web: `CourseTile` renders the icon at 74 × 74 with `object-cover`. SVGs from the Sanity CDN are served unoptimized and passed `remotePatterns` when the first seed used SVG icons.
- `studio/scripts/seed/check.ts` validates counts, ids, slugs, references and durations, and has no icon check.

## Decisions

### One logo per course, in a shared tile style

Each logo is a square SVG: a 72 × 72 tile with a 10 px radius and a white or brand glyph, matching the existing Next.js tile. Technology courses use that technology's mark. Concept courses get a hand-drawn glyph.

| Course | Logo | Source |
|---|---|---|
| Next.js App Router in Depth | Black tile with the "N" | Existing `public/courses/nextjs.svg` |
| TypeScript for Application Developers | Blue `#3178C6` tile with "TS" | Existing `public/courses/typescript.svg` |
| DevOps with Docker and Kubernetes | Docker whale | Existing `public/courses/docker.svg` |
| React Performance Engineering | `#61DAFB` atom on a `#20232A` tile | Simple Icons `react` (CC0) |
| Python for Data Work | White Python mark on a `#3776AB` tile | Simple Icons `python` (CC0) |
| PostgreSQL for Developers | White elephant on a `#4169E1` tile | Simple Icons `postgresql` (CC0) |
| Building AI Apps with LLMs | White sparkles on a violet `#6D28D9` tile | Hand-authored |
| Retrieval-Augmented Generation from Scratch | White document and magnifier on a teal `#0F766E` tile | Hand-authored |
| System Design Foundations | White connected nodes on a slate `#334155` tile | Hand-authored |
| Practical Web Security | White shield with a check on a red `#B91C1C` tile | Hand-authored |

- I download the three Simple Icons files once from jsDelivr (`simple-icons` npm package) and read them before saving, so they hold only a `<path>` and no scripts. I then wrap each one in the tile.
- The hand-authored glyphs use the same 24-grid, round-cap stroke style as the app's icon set, scaled into the tile.

### Files live next to the seed

- New `studio/scripts/seed/logos/<course-slug>.svg`, one per course. The three existing icons are copied in under their course slug, so the seed doesn't reach into the web app's `public/`.
- In `seed.ndjson`, on the 10 course lines only, `icon: null` becomes:
  `{"_type":"image","_sanityAsset":"image@file://./logos/<slug>.svg","alt":"<Course title> logo"}`.
- The edit is made by a short script that rewrites only the `icon` key on course lines. The other 131 lines stay byte-identical.

### Integrity check

`check.ts` gains one file check, "file: every course has an icon with alt text", plus a live check that every course's `icon.asset` resolves. This way, a future seed edit can't silently drop a logo.

### Re-import only the courses

1. Before importing, I compare each live course document with its seed line, ignoring system fields and `icon`. If any course was edited in Studio since the seed, I stop and ask rather than overwrite it.
2. The 10 course lines go to a scratch `.ndjson` with the `file://` paths made absolute. I import it with `sanity dataset import <file> --dataset production --replace`, which uploads the 10 SVG assets.

A full `npm run seed` would work too, but it would re-touch all 141 documents.

## Files

- `studio/scripts/seed/logos/*.svg` (10 new)
- `studio/scripts/seed/seed.ndjson` (10 course lines, the `icon` key only)
- `studio/scripts/seed/check.ts` (new icon checks)

## Security considerations

- The import uses the developer's CLI login. No token is written anywhere.
- Writes to `production`: the 10 course documents (same content, plus `icon`) and 10 new image assets. Sanity image assets are public by URL, which is fine for logos.
- The downloaded SVGs are read and reduced to plain paths before they are saved. No scripts, external references or `foreignObject`.
- The web app needs no config change: the SVGs are served from the already allowlisted CDN pattern, unoptimized, with no `dangerouslyAllowSVG`.

## Actions outside the repo (approved with this prompt)

- Fetch three icon files from cdn.jsdelivr.net (public, no project data sent).
- `sanity dataset import` of the 10 course documents into `production` with `--replace`.

## Acceptance criteria

- `npm run seed:check` passes every check, including the two new icon checks.
- A live query returns a non-null `icon.asset->url` ending in `.svg` and the right `alt` for all 10 courses.
- http://localhost:3000/ shows the 10 logos on the course cards, with no stock photos.
- Course pages still render with their cover images.
- `git diff` shows only `icon` changes on the 10 course lines of `seed.ndjson`.

## Checks to run

- `studio/`: `npm run typecheck`, `npm run seed:check`, and the live query above.
- Web: no code change, so no build. I take a headless screenshot of `/` at 1024 px and look at the cards.

## Commits

No AI attribution:

1. `chore(studio): add course logo SVGs to the seed`
2. `chore(studio): reference course logos in the seed`
3. `feat(studio): check course logos in the seed integrity check`
4. `docs: add course logos prompt`

## Manual test steps

1. `cd studio && npm run seed:check`: every check reports `ok`.
2. Open http://localhost:3000/. Each course card shows its logo (React atom, Python, elephant, sparkles, and so on), not a photo. Live updates refresh the page without a reload.
3. Studio → Courses → any course: the icon field shows the logo with "<Title> logo" as its alt text.
4. Open any course page: the hero still shows the cover photo.

## Needs your decision (not part of this change)

- The course page mockup's hero shows the course **logo** (the big "N"), but the page currently prefers the cover photo. Once logos exist, I can switch the hero to logo-first on a dark tile, which is a small web change. I'm leaving it as is unless you say so.

## Implementation notes (added after building)

- **Seed shape.** The course lines had no `icon` key at all, rather than `icon: null`. I inserted the key after `summary`, re-serializing each line only after confirming that `json.dumps` reproduced the original bytes. `git diff` shows 10 lines changed, each differing only by the inserted `icon`.
- **Drift check before import.** All 10 live courses matched their seed lines, ignoring system fields, `icon` and `coverImage`. No drafts existed, so `--replace` overwrote nothing authored in Studio.
- **Import.** I imported the 10 course lines, with absolute `file://` logo paths, from a scratch NDJSON: 10 documents and 10 SVG assets. Covers were reused, since the importer dedupes by hash.
- **Downloads.** The three Simple Icons files held only a `<title>` and one `<path>`. The generator asserts there is exactly one path and no `<script>` or `href` before wrapping it in a tile. Docker keeps the existing untiled whale, as before.
- **Checks.** Studio `npm run typecheck` exit 0. `npm run seed:check`: 11/11 ok, including the two new icon checks. The live icon check failed on all 10 courses before the import, which confirms it detects a missing logo.
- **Live query.** All 10 courses return an `.svg` `icon.asset->url` and "<Title> logo" alt text, and keep their cover.
- **Web.** `/` was verified through DevTools: 10 course cards, 10 SVG logos, all loaded, and refreshed by Live events without a restart. `/courses/practical-web-security` returns 200 and still shows its cover in the hero.
