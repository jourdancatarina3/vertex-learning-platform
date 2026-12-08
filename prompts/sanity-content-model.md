# Implementation prompt: Sanity content model, Studio, and server-side data layer

## Goal

1. A **standalone Sanity Studio workspace** (`studio/`) with the content model from AGENTS.md §8: `course` (with embedded `module` objects), `lesson`, `instructor`, and `category`.
2. A **server-only read client and data layer** in the web app. It reads a **private** dataset with a Viewer token and gives the catalog, course, lesson, and instructor pages typed getters.
3. A **small seed fixture**: the three home-page courses, with instructors, categories, modules, and lessons. The home page then reads its courses from Sanity instead of hardcoded data.

Out of scope: the `video` document and ingestion, the agent context (search config) document, progress records, Portable Text rendering, the catalog/course/lesson/instructor pages themselves, search, PostHog, Visual Editing and draft mode, and webhooks.

## Skills and docs read

- `AGENTS.md` §2, §5 (two standalone workspaces, server-only data access, private dataset), §6, §7, §8 (fixed fields and relationships), §11 (search needs course icon and module/lesson labels), §12 (private dataset, server-only token, env + `.env.example`), §13.
- `sanity-best-practices`: `SKILL.md` (global rules, token minting, go-ahead for deploys), `references/project-structure.md` and `nextjs.md` (standalone Studio over embedded, migrating an embedded Studio), `schema.md` (define* helpers, icons, references vs objects, validation), `typegen.md` (config in `sanity.cli.ts`, monorepo paths, `--enforce-required-fields`, committing `sanity.types.ts`), `groq.md` (projections, `_ref` over joins in filters, merged dereferences, reverse references), `image.md` (hotspot, alt, LQIP projection), `studio-structure.md`, `portable-text.md`.
- `content-modeling-best-practices` (data over presentation; module embedded, lesson referenced).
- `next-sanity` 13 (`node_modules/next-sanity/README.md`, `dist/live/conditions/react-server/index.d.ts`, `dist/live/conditions/next-js/index.js`): with `cacheComponents`, `defineLive({ strict: true })` requires `perspective` and `stega` on every fetch. `sanityFetch` calls `cacheTag(...)` and `cacheLife(sanity)` (1 year) itself, but needs one shared `'use cache'` boundary. `browserToken` is only sent to the browser in draft mode, and `browserToken: false` disables it outright.
- Next.js docs: `getting-started/server-and-client-components.md` (`server-only`), `config/next-config-js/cacheLife.md`, `components/image.md` (remote SVG `src` is served `unoptimized` automatically; `remotePatterns` covers other formats).
- Sanity docs (web search): the Live Content API event stream accepts connections **without a token, including on private datasets**, and `SanityLive` handles published updates on its own ([relay live draft updates](https://www.sanity.io/docs/developer-guides/relay-live-draft-updates), [Live Content API reference](https://www.sanity.io/docs/http-reference/live)).

## Code and project inspected

- **Uncommitted embedded-Studio scaffold** from `sanity init`: `app/studio/[[...tool]]/page.tsx` (`NextStudio` at `/studio`), root `sanity.config.ts` (`'use client'`, `basePath: '/studio'`), root `sanity.cli.ts`, `sanity/{env,structure}.ts`, `sanity/schemaTypes/index.ts` (empty), `sanity/lib/{client,image,live}.ts`. It also added `sanity`, `@sanity/vision`, `styled-components`, `next-sanity` and `@sanity/image-url` to the web `package.json`. AGENTS.md §5/§6 forbid an embedded Studio, so this gets replaced (see Decisions).
- Sanity project `o0smujda`, dataset `production`. The CLI is logged in with the administrator role.
  - **The dataset is `public`.** AGENTS.md requires private.
  - **The dataset has no documents.**
  - CORS already allows `http://localhost:3000` and `http://localhost:3333`.
  - `.env.local` has `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`, but no read token.
- Latest `sanity` is **6.28.0** (Node ≥ 22.12; we run 24.6). `next-sanity` 13.5.2 accepts `sanity` ^5.29 or ^6 as a peer.
- Web: Next 16.5, React 19.3, `cacheComponents: true`. No `'use cache'` yet anywhere.
  - `lib/courses.ts` has placeholder `CourseSummary[]`, `getCourses()`, and `formatDuration()`. Its comment already plans the swap to GROQ.
  - `app/(site)/page.tsx` maps `CourseSummary` → `CourseTile` (`icon {src, alt}`, `level`, formatted duration, `moduleCount`). `CourseTile` renders the icon with `next/image` at 74 px.
  - `ResourceCard` shows `fileType` ("PDF") and an optional size. `LessonCard` shows meta like "Lesson 5.1 · 12:45".
- Root `tsconfig.json` includes `**/*.ts` and `.gitignore` ignores `/node_modules` (anchored), so a `studio/` folder needs explicit excludes and ignores.

## Decisions

### Workspace layout

Keep the Next.js app at the repo root as the **web workspace**, and add `studio/` beside it as the **Studio workspace**, with its own `package.json`, lockfile, and `node_modules`. No npm workspaces: each app manages its own dependencies, which is the skill's recommended monorepo shape. Moving the web app into `web/` would churn every file, Vercel settings, and the Next-managed `AGENTS.md` for no gain.

Remove the embedded scaffold: `app/studio/`, root `sanity.config.ts` and `sanity.cli.ts`, and the root `sanity/` folder. Its useful parts move to `studio/` (config, structure) and `lib/sanity/` (env, client, image, live). The web `package.json` drops `sanity`, `@sanity/vision` and `styled-components` and keeps `next-sanity` and `@sanity/image-url`. npm still installs `sanity` and `styled-components` as `next-sanity` peers, but no web code imports them.

### Studio (`studio/`)

- `sanity@^6.28`, `@sanity/vision`, `@sanity/icons` (per-icon subpath imports if v5 exports them, otherwise root imports), `react`, `react-dom`, `styled-components`, `typescript`.
- `sanity.config.ts`: `structureTool({ structure })` and `visionTool`. `projectId` and `dataset` come from `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` in `studio/.env.local`, which is gitignored. `studio/.env.example` is committed.
- `sanity.cli.ts`: `api` from the same env vars; `deployment: { autoUpdates: true }`, plus the `appId` the first deploy prints; TypeGen config (below).
- Structure, in this order: **Courses**, **Lessons**, **Instructors**, **Categories**. Future types (video, context) stay out of the list until their own tasks.
- Hostname for `sanity deploy`: **`vertex-academy`** (→ `vertex-academy.sanity.studio`). `vertex-learning` was planned first but was already taken; you chose `vertex-academy`.

### Content model

Field names follow the "data, not presentation" rule. Module and lesson numbers are derived from order, never stored. The Studio's `title` is omitted where it only repeats the name.

**`category`** (document, `TagIcon`)
- `title` (required), `slug` (required, from title), `description` (text).

**`instructor`** (document, `UserIcon`)
- `name` (required), `slug` (required, from name).
- `photo` (image, hotspot, `alt` field), `expertise` (string, required; e.g. "Senior frontend engineer · Next.js & React"), `bio` (text).

**`lesson`** (document, `PlayIcon`)
- `title` (required), `slug` (required, from title; unique across lessons, the slug type's default).
- `videoUrl` (url). A custom **error** rule requires it and allows only YouTube (`youtube.com`, `youtu.be`), Vimeo (`vimeo.com`, `player.vimeo.com`) or Bunny Stream (`*.mediadelivery.net`) hosts. It's a custom rule rather than `required()`, so the generated type stays `string | null`. That matches reality: the seed leaves it blank, and API imports bypass Studio validation. Publishing from the Studio is still blocked until it's filled.
- `poster` (image, hotspot, `alt`).
- `durationSeconds` (number, required, integer ≥ 1; the description gives "765 = 12:45").
- `isFreePreview` (boolean, initial `false`; a label only), `studentCount` (integer ≥ 0, optional).
- `notes` (Portable Text): normal, h2, h3, blockquote; bullet and number lists; strong, em, and inline `code`; `link` annotation (http, https, mailto). No code-block plugin.
- `keyPoints` (array of strings; at least 1 is an error, more than 6 is a warning), `proTip` (text, optional).
- `resources` (array of `resource` objects).
- Document-level **warning** if the lesson is referenced by more than one published course. The data layer derives the course with a reverse reference, so a lesson should belong to exactly one course.

**`resource`** (object): `type` (radio: PDF, Article, Documentation, Repository, Video, Link), `title` (required), `description`, `url` (required, http/https). There's no file size: AGENTS.md models resources as URLs, so the card's optional size just won't show.

**`course`** (document, `BookIcon`)
- `title` and `slug` (required).
- `summary` (text, required; over 200 chars is a warning).
- `icon` (image, required, accepts SVG/PNG/WebP, `alt`). It's the course logo used on tiles and search results; §11 asks for "course name and icon".
- `coverImage` (image, hotspot, `alt`, optional).
- `level` (radio `beginner` / `intermediate` / `advanced`, required; the web maps it to "Beginner" and so on).
- `price` (number ≥ 0, required, 0 means free), `isPopular` (boolean, initial `false`), `studentCount` (integer ≥ 0, optional).
- `learningOutcomes`: array of `learningOutcome` objects, max 6 (warning).
- `instructor` (reference → instructor, required), `category` (reference → category, required).
- `modules` (array of `module` objects, at least 1). A custom rule makes it an **error** for a lesson to appear twice anywhere in the course.

**`learningOutcome`** (object): `icon` (string from a fixed list: `target`, `layout`, `chart`, `play`, `file`, `bookmark`, `star`, `lock`, `eye`, `folder`; these map to the app's existing icon set, default `target`), `title` (required), `description` (required). The list can grow when the course page design arrives.

**`module`** (object, embedded in course): `title` (required), `summary` (text, required), `lessons` (array of references → lesson, at least 1, unique). The preview shows "n lessons".

Previews:
- course: icon, title, "Intermediate · 3 modules".
- lesson: poster, title, "12:45 · Free preview".
- instructor: photo, name, expertise.

### TypeGen

Configured in `studio/sanity.cli.ts`:
- `path: '../{app,components,lib}/**/*.{ts,tsx}'`
- `schema: 'schema.json'`
- `generates: '../sanity.types.ts'`
- `overloadClientMethods: true`
- `enabled: true`, so `sanity dev` regenerates types.

The script `npm run typegen` in `studio/` runs `sanity schemas extract --enforce-required-fields && sanity typegen generate`. `sanity.types.ts` at the repo root is committed; `studio/schema.json` is gitignored.

### Web data access (`lib/sanity/`)

| File | Contents |
|---|---|
| `env.ts` | `projectId` and `dataset` from `NEXT_PUBLIC_SANITY_*` (asserted), plus `apiVersion = '2026-12-08'`. |
| `client.ts` | `import 'server-only'`. `createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: 'published' })`, with no token here. |
| `live.ts` | `import 'server-only'`. `defineLive({ client, serverToken: process.env.SANITY_API_READ_TOKEN, browserToken: false, strict: true })`. It exports `SanityLive` and one helper, `fetchPublished(query, params)`, with `'use cache'`, `perspective: 'published'` and `stega: false`. That helper is the app's only cache boundary for Sanity reads. Content changes reach pages through `<SanityLive includeDrafts={false} />` in the root layout, which listens to the Live Content API **without any token** and revalidates the matching cache tags. |
| `image.ts` | `urlFor()` (scaffold version, no token). |
| `queries.ts` | All GROQ as `defineQuery`, with uniquely named queries and shared fragments for image and course summary. |

`next.config.ts` adds `images.remotePatterns` for `https://cdn.sanity.io/images/<projectId>/<dataset>/**`, so non-SVG icons and posters can use `next/image`.

### Data layer (typed getters, all `server-only`)

| File | Getters |
|---|---|
| `lib/courses.ts` | `getCourses()` → `CourseSummary[]` (same shape as today, plus `category`, `price`, `isPopular`, `lessonCount`). `getCourse(slug)` → full course with numbered modules and lessons, outcomes, instructor, category, and totals. `getCourseSlugs()`. |
| `lib/lessons.ts` | `getLesson(slug)` → lesson fields, plus the parent course derived by **reverse reference** (`*[_type == "course" && references(^._id)][0]`) with its outline. Adds the lesson's position: `moduleNumber`, `lessonNumber` ("2.1"), and `moduleTitle`. `getLessonSlugs()`. |
| `lib/instructors.ts` | `getInstructor(slug)` → instructor and their course summaries (`instructor._ref == ^._id`). `getInstructorSlugs()`. |
| `lib/categories.ts` | `getCategories()`. |
| `lib/outline.ts` | `numberOutline(modules)` and `findLessonPosition(...)`: pure helpers for "Module 2" and "Lesson 2.1", reused later by search. |
| `lib/format.ts` | `formatDuration(minutes)` moved out of `lib/courses.ts` (which becomes `server-only`), plus `formatTimestamp(seconds)` → "12:45". |

Details:
- Course duration = `math::sum(modules[].lessons[]->durationSeconds)`, computed in GROQ.
- Module and lesson counts use `count(...)`.
- Catalog order is popular first, then creation order (`order(isPopular desc, _createdAt asc)`).
- Queries filter on `_type` and `slug.current` (indexed) and use `_ref` comparisons, never `->` joins in filters.
- Missing documents return `null`; the pages will call `notFound()`.

### Home page

`app/(site)/page.tsx` keeps its markup. It imports `formatDuration` from `lib/format`, and `getCourses()` now reads Sanity. The tile numbers will change from the mockup's placeholder values ("12 modules", "18h 24m") to the fixture's real totals (about 3 modules and a few hours each).

### Seed fixture (`studio/seed/`)

- `fixture.ts` holds the data. `seed.ts` writes it with `sanity exec seed/seed.ts --with-user-token`, which uses your CLI login for this one-off and doesn't mint or store any token.
- The script **aborts if any course already exists**, so it can't duplicate. It creates documents with generated `_id`s and wires references from the returned ids. It uploads the three SVG icons from `public/courses/` as image assets.
- Content:
  - **2 fictional instructors.** Maya Chen (Next.js, TypeScript) and Daniel Okafor (Docker), with no photos.
  - **3 categories.** Web Development, DevOps, Programming Languages.
  - **3 courses** matching the home tiles: titles, summaries and levels as today, `Next.js for Production` marked popular, and sample prices.
  - **3 modules × 2 lessons** per course (18 lessons). Each module's lessons genuinely cover its topic (e.g. Next.js → "Data Fetching and Caching" → "Data Fetching in Server Components", "Caching and Revalidation").
  - **Each lesson** gets short accurate notes (Portable Text with a heading and paragraphs), 3 key points, a pro tip, 1–2 resource links to official docs, a plausible `durationSeconds`, and `isFreePreview` on each course's first lesson.
- **Video URLs are left blank.** Those lessons show a validation error in the Studio until you add real URLs. Durations are placeholders and should be corrected when real videos are added. No student counts are seeded.

## Assumptions

- `production` stays the only dataset, and making it private is fine now. Studio users are unaffected; the web reads it with the token.
- Image assets stay reachable by URL even on a private dataset (Sanity asset URLs are public). Nothing sensitive goes into images.
- One Viewer token named "Vertex web (read)" is enough for local and, later, Vercel.

## Requirements

- The web app has no Studio route, no `sanity.config.ts`, and doesn't import `sanity`.
- `npm run dev` in `studio/` opens the Studio at `localhost:3333` with the four types, previews and validation above.
- Every Sanity read in web goes through `fetchPublished` in a `server-only` module. `SANITY_API_READ_TOKEN` has no `NEXT_PUBLIC_` prefix, and the browser gets no token (`browserToken: false`).
- `/` renders the three seeded courses from Sanity and stays partially prerendered, as it is today.
- `.env.example` (root) lists `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` and `SANITY_API_READ_TOKEN`. `studio/.env.example` lists `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`.
- `sanity.types.ts` is generated and committed. Getter return types come from it, with no hand-written query result types and no `any`.

## Security considerations

- The **dataset is set to private** (`sanity datasets visibility set production private`).
- The **read token** is minted with the `viewer` role (`sanity tokens add "Vertex web (read)" --role viewer --json`). The JSON is piped into a small Node one-liner that appends `SANITY_API_READ_TOKEN=…` to the gitignored `.env.local`. The token is never printed, logged or committed.
- The token is only referenced in `lib/sanity/live.ts` (`server-only`). After the build I check that its value and its variable name are absent from `.next/static`, reporting counts only.
- No write token in this task. The seed uses your CLI session via `--with-user-token` for a single local run.
- The Live Content API connection from the browser carries no token and only receives opaque sync tags, never content.
- The deployed Studio (`*.sanity.studio`) requires a Sanity login. Existing CORS origins are unchanged; the production web origin gets added at deploy time.
- `.gitignore` gains `studio/node_modules`, `studio/dist`, `studio/.sanity`, `studio/schema.json`, and `!/studio/.env.example`.

## Actions outside the repo (need your go-ahead, granted by approving this prompt)

1. Set dataset `production` to **private**.
2. Mint the **Viewer token** "Vertex web (read)" and store it in `.env.local`.
3. `sanity schemas deploy` (schema documents into the dataset).
4. `sanity deploy --url vertex-academy` (hosted Studio; also required before the Context MCP will serve the dataset).
5. Run the **seed** (writes ~26 documents and 3 image assets to `production`).

## Acceptance criteria

1. `studio/`: `npm run dev` serves the Studio. The Courses list shows the three seeded courses with their icons. Opening one shows its modules, each listing 2 lessons.
2. A seeded lesson shows a "video URL required" error. Pasting `https://example.com/x` gives a provider error, and a YouTube URL clears it.
3. Adding the same lesson to two modules of one course gives an error.
4. `https://vertex-academy.sanity.studio` loads after login.
5. `/` shows the three courses from Sanity: titles, summaries, icons, levels, and derived durations and module counts.
6. In dev, editing a course summary in the Studio and publishing updates `/` within a few seconds, with no restart.
7. Without a token, `curl` to the dataset's query API returns no documents, which confirms it's private.
8. Type check, lint and build pass in web. Type check and schema validation pass in `studio/`. The read token isn't in `.next/static`.

## Checks to run

**Studio** (`studio/`)
- `npx tsc --noEmit`
- `npx sanity schemas validate`
- `npm run typegen`
- `npx sanity schemas deploy`
- `npx sanity deploy --url vertex-academy`
- `npm run seed`, then `npx sanity documents query` counts per type (expect 3 / 18 / 2 / 3)

**Web** (repo root)
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build` (`/` ◐; the token check against `.next/static` reports counts only)
- `npm run dev`: `curl /` and confirm the three course titles are in the HTML, and that icon URLs point at `cdn.sanity.io`.

**Platform**
- `npx sanity datasets visibility get production` → `private`.
- Unauthenticated `curl` of a count query returns `0` or an error.
- `curl -N --max-time 5` on the Live Content API events endpoint without a token gets a `welcome` event. This proves `SanityLive` works on the private dataset. If it doesn't, I'll stop and report before relying on live revalidation.

## Commits

New branch **`feat/sanity-content-model`** from `feat/clerk-auth`, as micro commits with no AI attribution:

1. `feat(studio): add standalone Sanity Studio workspace`
2. `feat(studio): add category and instructor schemas`
3. `feat(studio): add lesson schema with resources and notes`
4. `feat(studio): add course schema with modules and outcomes`
5. `feat(studio): add desk structure`
6. `feat(studio): add sample content seed`
7. `chore(web): exclude studio from web lint and type check`
8. `feat(sanity): add server-only read client and live fetch`
9. `feat(sanity): add GROQ queries and generated types`
10. `feat(data): add course, lesson, instructor and category getters`
11. `feat(home): read courses from Sanity`
12. `feat(layout): render SanityLive in the root layout`
13. `chore(studio): read deploy app id from env`
14. `docs: add Sanity content model prompt`

The untracked embedded-Studio scaffold is deleted, never committed. No push and no PR unless you ask.

## Manual test steps

1. `cd studio && npm run dev`, then open http://localhost:3333 and log in.
2. **Courses** → *Next.js for Production*: check the icon, level, price, instructor, category, and 3 modules × 2 lessons.
3. **Lessons** → any lesson: see the "video URL required" error.
   - Paste a YouTube URL: the error clears. Don't publish unless you mean to.
   - Paste `https://example.com/v`: a provider error shows.
4. In another terminal, from the repo root: `npm run dev`, then open http://localhost:3000. The three course tiles come from Sanity.
5. In the Studio, change *Docker Essentials*' summary and publish. Within a few seconds `/` shows the new text without a reload. Revert it afterwards.
6. Open https://vertex-academy.sanity.studio and confirm the same content.
7. Optional: replace the blank video URLs and placeholder durations with real ones as you record lessons.

## Implementation notes (added after building)

**Deviations from the plan**
- **Read token on the base client.** `defineLive`'s `sanityFetch` (next-sanity 13.5) sends `serverToken` only for draft perspectives or stega. For published reads it passes `token: undefined`, which returned **0 courses** from the private dataset (the first build prerendered an empty grid). The fix puts `SANITY_API_READ_TOKEN` on the `server-only` base client in `lib/sanity/client.ts`; `@sanity/client` uses `overrides.token || config.token`. I checked `SanityLive`'s source: the browser config it sends is only projectId, dataset, apiHost, apiVersion, and `browserToken` (disabled), so the client token never reaches the browser.
- **Hostname.** `vertex-learning` was taken. You chose `vertex-academy`.
- **App id from env.** The first deploy printed an app id. `studio/sanity.cli.ts` reads it from `SANITY_STUDIO_APP_ID` (in `studio/.env.local`, listed in `studio/.env.example`), so later deploys don't prompt.
- **Generated types not linted.** `sanity.types.ts` is in the ESLint ignores; TypeGen emits an empty `SanityQueries` interface that trips `no-empty-object-type`.
- **Commits.** The getters landed as three commits instead of one (helpers → home → other getters), so each commit type-checks on its own.
- **Extra commit.** `chore(studio): read deploy app id from env`.

**Platform state**
- Dataset `production` is **private**. An unauthenticated `count(*[_type=="course"])` returns `0`. Sanity notes that image and file assets stay public by URL.
- Token "Vertex web (read)" has the `viewer` role and no expiry, and is stored only in the root `.env.local`.
- The schema is deployed (`_.schemas.default`). The Studio is at https://vertex-academy.sanity.studio with auto-updates on. A fresh hostname served 404 for about 20 s, then redirects to login.
- The Live Content API events endpoint without a token answers `event: welcome` on the private dataset. In the dev log, `<SanityLive>` reports "connected and listening for live events to published content".
- The seed created 3 categories, 2 instructors, 18 lessons and 3 courses, plus 3 SVG icon assets. Re-running aborts ("already has 26 content documents"). All 18 lessons have no `videoUrl`.

**Check results**
- Studio: `tsc --noEmit` exit 0; `sanity schemas validate` 0 errors / 0 warnings; `npm run typegen` 8 queries, 25 schema types; `sanity schemas deploy` ✓; `sanity deploy` ✓ (one harmless Vite warning about `experimental.nativeMagicString`).
- Web: `tsc --noEmit` exit 0; `eslint` exit 0; `next build` exit 0. Routes:
  - `/` ◐ with a 1y revalidate (Sanity's cache life; Live events refresh it).
  - `/design-system` ○.
  - `/studio` is gone (404).
- Prerendered `/`: all three titles; levels Intermediate, Beginner, Intermediate; 3 modules each; durations 1h 14m, 1h 13m, 1h 13m (the seeded lesson sums); icons from `cdn.sanity.io/images/<project>/<dataset>/…svg`.
- Token scan: the value appears in 0 files under `.next/static` and `.next/server/app`, and the variable name in 0 files under `.next/static`.
- A throwaway type test confirmed the getters return TypeGen-inferred types, not `any`.
- **Not automated:** live revalidation after a Studio publish (acceptance 6). It needs a browser session plus a content edit, so it's manual test step 5.
