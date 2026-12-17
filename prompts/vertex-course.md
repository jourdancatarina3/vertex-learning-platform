# Implementation prompt: Course Detail Page

## Goal

Build `/courses/[slug]` from `design/vertex-course.png`, wired to the seeded Sanity content through the existing `getCourse()` getter. The page has five sections:

1. **Breadcrumb**: All Courses › *Course title*.
2. **Hero**: the cover image on the left. On the right: Popular pill (only when `popular`), Playfair title, summary, a meta row (level, total duration, module count, student count), a primary CTA, and a Bookmark button.
3. **What you'll learn**: a framed panel holding the course's learning outcomes as a 2-column grid of icon cards.
4. **Course Content**: a "N modules • total duration" header, then a numbered list of modules joined by a vertical timeline line. Each row shows the module title, summary and duration, and expands to list its lessons. The first 6 modules show, followed by a "Show all N modules" button.
5. **Progress strip**: "Your Progress", the percentage, a progress bar and a CTA, over the decorative orange bars at the bottom of the frame.

The desktop layout matches the mockup at 1024 px. Below that it adapts down to 375 px.

Out of scope: progress tracking (records, server route, real percentages), persisted bookmarks, the lesson page, the catalog page, PostHog, and search. Lesson and catalog links are wired but 404 until those pages exist.

## Skills and docs read

- `AGENTS.md` §2, §3, §5, §7, §8, §12, §13, §14.
- `sanity-best-practices` (GROQ and Next.js integration). No query change is needed (see Data).
- `prompts/vertex-design-system.md` and `prompts/vertex-home.md`, for the tokens, the measuring and calibrating approach, and the decision that the written spec beats the mockup palette.
- `prompts/sanity-content-model.md` and `prompts/clerk-setup.md`, for the getters, the private dataset, and the rule that browsing stays public.
- `node_modules/next/dist/docs/`:
  - `functions/generate-static-params.md` and `file-conventions/dynamic-routes.md` (§ With Cache Components). With `cacheComponents`, `generateStaticParams` must return at least one param. Params it doesn't list render on the first request and are then saved.
  - `functions/generate-metadata.md` and `functions/not-found.md`.

## Code inspected

- **Next 16.5 / React 19.3 / Tailwind 4.3**, with `cacheComponents` and `partialPrefetching` on. The web app is at the repo root and the Studio is in `studio/`.
- `app/(site)/layout.tsx` is the shell: hatched gutters, a 966 px framed column and `SiteHeader`. The course page goes inside it.
- `lib/courses.ts` already has the data access:
  - `getCourse(slug)` returns level labels, `isPopular`, `durationMinutes`, `learningOutcomes`, `studentCount`, `coverImage` (with `lqip` and hotspot), `instructor`, and `modules` numbered by `numberOutline` (`number`, plus `lessons[]` with `_id`, `title`, `slug`, `duration` in seconds, `freePreview` and `number` "1.1").
  - `getCourseSlugs()` lists the course slugs.
  - Reads go through `fetchPublished` (`"use cache"`, server-only token, `<SanityLive>` revalidation).
- `lib/format.ts` has `formatDuration(minutes)` and `formatTimestamp(seconds)`.
- Components to reuse:
  - `Breadcrumbs` (14 px, chevron separators).
  - `Badge variant="popular"`.
  - `Button`: variants `primary` and `tertiary`, sizes `md`/`lg`/`xl`.
  - `ProgressBar` (supports `showValue={false}`) and `cardClassName`.
  - `FooterBars` from `app/(site)/_components/` (186 px block).
  - Icons: `Signal`, `Clock`, `File`, `ArrowRight`, `Bookmark`, `ChevronDown`, `PlayCircle`, `Target`, `LayoutGrid`, `BarChart`, `FileText`, `Star`, `Lock`, `Eye` and `Folder`.
  - There are no icons yet for users, layers, workflow, gauge, rocket, sparkles, shield, puzzle or code.
- Studio `learningOutcome.icon` has a fixed list: `target, layout, chart, play, file, bookmark, star, lock, eye, folder, layers, workflow, gauge, rocket, sparkles, shield, puzzle, code`. TypeGen exposes it as a union on `COURSE_QUERY_RESULT`.
- Seeded data (`studio/scripts/seed/seed.ndjson`):
  - 10 courses, each with 4 modules of 3 lessons and 4 outcomes.
  - Outcome icons used: layers, workflow, gauge, rocket, sparkles, shield, puzzle, code.
  - No course has an `icon`. Every course has a 16:9 `coverImage`.
  - `studentCount` ranges from 7,420 to 31,450, and the first lesson of each course is `freePreview`.
  - The mockup's course ("Next.js for Production", 12 modules) is not in the seed. The page renders whatever course the slug names.

## How the mockup was measured

The mockup is 1024 × 1536 px. It is read 1:1 as a 1024 px viewport, the same as the home page, and uses the same shell (29 px gutters, 966 px frame). Positions come from a pixel script on the PNG.

After the build, I screenshot the page in headless Chrome at 1024 px and run the same script on the screenshot, then adjust until edges are within a few px. The values below are starting points.

| Element | Mockup (1024 px viewport) |
|---|---|
| Breadcrumb | Baseline row at y ≈ 131, x = 66 (37 px inside the frame). About 15 px. "All Courses" is `neutral-500`, the current page `neutral-700` |
| Hero image | 279 × 326 at (65, 176), radius about 12, object-cover |
| Hero right column | Starts at x = 404 (39 px gap after the image). Pill 26 px tall at y = 176. Title Playfair about 48 / 56 px, medium, top at y = 233. Summary about 18 / 31 px, `neutral-500`, 3 lines at a max width of about 400 px, top at y = 305. Meta row at y = 420–437: 14 to 18 px outline icons, about 12.5 px text, with gaps of about 36 px between items |
| Hero buttons | Primary 205 × 53 at (404, 470), text about 16 px, trailing arrow, soft orange shadow. Bookmark 142 × 53, `tertiary` look (`line` border, translucent white), leading bookmark icon, 18 px gap |
| Outcomes panel | 884 × 399 at (65, 564), radius about 16, `line` border, faint white fill. "What you'll learn" Playfair about 22 px at y ≈ 610, x = 95 |
| Outcome cards | 2 columns, each about 404 × 139, 24 px column gap and 21 px row gap. Inset 28 px from the panel. Radius about 12, `line` border. A 52 px orange outline icon (stroke about 1.5) at the left, then Playfair title about 18.5 px and a 2-line description at about 14.5 / 25 `neutral-500`, starting at x + 114 |
| Course Content head | "Course Content" Playfair about 22 px at y ≈ 1007, x = 69. On the right: "N modules • 18h 24m", about 13 px, `neutral-500` |
| Module list | 880 wide at (67, 1038), radius about 12, `line` border, rows about 60 px apart and divided by `line` hairlines. Per row: a 38 px circled number (`line` border) at x ≈ 88, joined to the next circle by a 1 px vertical line. Title about 14.5 px medium `neutral-900`, summary about 12.5 px `neutral-500`. Duration about 13.5 px `neutral-500`, right-aligned before an 18 px chevron |
| Show all button | 213 × 43, centered, straddling the bottom border of the list (top at y = 1401). `line` border, canvas fill, about 15 px text, trailing chevron |
| Progress strip | 883 × about 80 at (65, 1450), radius about 12, `line` border, translucent white over the bars. "Your Progress" about 12.5 px `neutral-500`, "35% complete" about 15 px, bar 280 × 9 at x = 223. CTA 215 × 53 right-aligned 20 px in |
| Bars | `FooterBars` sitting behind the strip and flush with the bottom of the frame |

## Decisions

### Route and rendering

- `app/(site)/courses/[slug]/page.tsx` is a Server Component.
  - `generateStaticParams()` returns `getCourseSlugs()`. All 10 seeded courses prerender, and courses published later render on their first request.
  - `generateMetadata()` sets the title to the course title and the description to its summary.
  - An unknown slug calls `notFound()`, which uses the default 404.
- Content changes arrive through the existing `<SanityLive>` cache tags. No new revalidation is added.
- Client JS is limited to two small components: the module list (expand rows and "show all") and the Bookmark toggle. Everything else renders on the server.
- **Lesson links** go to `/lessons/[slug]`, because `getLesson(slug)` is keyed by the lesson slug alone and derives its course. They 404 until the lesson page is built. The breadcrumb's "All Courses" goes to `/courses`, the planned catalog.

### Data

No GROQ or TypeGen change. Everything comes from `getCourse()`:

| UI | Source |
|---|---|
| Image | `coverImage.asset.url` (plain asset URL, which passes `remotePatterns`), with `placeholder="blur"` from `lqip`. The hotspot becomes `object-position` (`x%`/`y%`), because the remote pattern rejects image-builder query strings. Falls back to `icon.src`, then to a neutral tile |
| Popular pill | `isPopular` |
| Meta | `level`, `formatDuration(durationMinutes)`, `moduleCount` ("1 module" / "N modules"), and `studentCount` through a new `formatCount()` ("18.2k students"). The students item is hidden when the count is null |
| Outcomes | `learningOutcomes[]`. The section is hidden when the course has none |
| Modules | `modules[]`. Duration is the sum of the lessons' `duration`, rounded to minutes and passed through `formatDuration`. The number is `module.number` |
| Lessons (expanded) | `lesson.number`, `title`, `formatTimestamp(duration)`, a "Free preview" `Badge` when `freePreview` is set, and a link to `/lessons/<slug>` |
| CTA target | The first lesson of the first module that has one. With none, both CTAs render disabled |

### Progress (your choice: 0% + Start Learning)

Progress tracking doesn't exist yet. The strip renders with a real **0%** ("0% complete" and an empty bar), and both CTAs say **"Start Learning"** and open lesson 1.1.

The progress section takes `{ percent, ctaLabel, ctaHref }` props, so the progress feature can later pass the learner's real percentage, the "Continue Learning" label and the resume lesson without touching the markup. No stub progress module is added, and no number is invented.

### Bookmark

Bookmarks have no backend and none is in scope. The Bookmark button is presentational: a client toggle with `aria-pressed` that swaps to the filled icon. It is **not persisted**, and a reload resets it.

### Styling

- I follow the home page decisions. Token orange (`primary-500/600`) is used instead of the mockup's coral, and buttons keep the design-system 12 px radius. The display font (Playfair) is used for the title, section headings and outcome card titles. Body text is Inter, sized by width to keep the mockup's line breaks.
- Instructor: AGENTS §8 says to surface the instructor on the course page, but the mockup shows none. The design is the source of truth, so I don't add one (see Needs your attention).

### Files

| File | Change |
|---|---|
| `app/(site)/courses/[slug]/page.tsx` (new) | The page: params, metadata, `notFound`, breadcrumb, and the sections below |
| `app/(site)/courses/[slug]/_components/course-hero.tsx` (new) | Image, pill, title, summary, meta row and CTAs (server) |
| `app/(site)/courses/[slug]/_components/bookmark-button.tsx` (new, client) | The presentational toggle |
| `app/(site)/courses/[slug]/_components/learning-outcomes.tsx` (new) | The panel and cards, plus the `icon key → Icon` map typed `Record<Outcome["icon"], …>`, so a new schema icon fails the type check until it is mapped |
| `app/(site)/courses/[slug]/_components/course-outline.tsx` (new, client) | The heading row (rendered by the page), then the list: each module is a native `<details>`/`<summary>` row (keyboard-accessible, with the chevron rotating on open) plus the timeline line. Shows the first 6; "Show all N modules" reveals the rest and only renders when there are more than 6. It receives plain serializable module data |
| `app/(site)/courses/[slug]/_components/course-progress.tsx` (new) | The progress strip over `FooterBars` |
| `components/ui/icons.tsx` | Add `UsersIcon`, `LayersIcon`, `WorkflowIcon`, `GaugeIcon`, `RocketIcon`, `SparklesIcon`, `ShieldIcon`, `PuzzleIcon` and `CodeIcon`, all hand-authored on the same 24-grid, round-cap spec |
| `components/ui/button.tsx` | Add size `cta` (h-13, px-5.5, 16 px) for the 53 px hero and strip buttons. Existing sizes are unchanged |
| `lib/format.ts` | Add `formatCount(n)`: 940 → "940", 2100 → "2.1k", 18240 → "18.2k", 1,250,000 → "1.3M" |

If the strip needs the footer bars positioned differently, `FooterBars` gets only additive props, and the home page is unchanged.

### Responsive (no mobile reference)

- **Hero:** below `md` it stacks. The image is full width at about a 4:3 crop (max 420 px tall), with the text under it. The title steps 48 → 40 → 34 px. The meta row wraps. The buttons sit side by side and wrap to full width under about 400 px.
- **Outcomes:** 1 column below `md`. Panel padding shrinks to 16 to 20 px.
- **Course Content:** the head stacks the count under the title on narrow screens. In each row, duration and chevron stay on the right while the title and summary wrap. Circles drop to 32 px.
- **Progress strip:** below `sm` it stacks: label and percentage, then the full-width bar, then a full-width CTA.
- Frame and gutters behave as on the home page. There is no horizontal scroll from 375 px up.

## Assumptions

- Lesson pages will live at `/lessons/[slug]`, and the catalog at `/courses`.
- "What you'll learn", "Course Content", "Your Progress" and the button labels are static UI copy.
- The free preview label is display only, not access control (AGENTS §7).

## Requirements

- Every value on the page comes from Sanity through `getCourse()`. Nothing is hardcoded from the mockup's Next.js course, and no count, duration or percentage is invented.
- The course pages prerender at build time, and `/` and `/design-system` are unchanged.
- No new npm dependencies, and no client-side Sanity access or tokens.
- Accessible markup:
  - Headings are one `<h1>` (course title), `<h2>` for "What you'll learn" and "Course Content", and `<h3>` for outcome titles.
  - Module rows are `<details>`/`<summary>`, and the show-all control is a `<button aria-expanded>`.
  - The Bookmark button uses `aria-pressed`, the progress bar keeps its `progressbar` semantics, and decorative icons are `aria-hidden`.
  - The cover image's alt text comes from Sanity.
  - Focus rings are visible on every control.
- Component additions are additive, and existing defaults are unchanged.

## Security considerations

- Reads stay server-only through `fetchPublished` and the existing Viewer token. No new env vars, and nothing reaches the browser apart from rendered HTML and the plain module and lesson data the outline component needs (titles, slugs, durations).
- No writes, and no user data is read. The Bookmark toggle is local state only.
- Images load from the project's Sanity CDN pattern, which is already allowlisted. No `dangerouslyAllowSVG`.
- Slugs come from the URL into a parameterized GROQ query (`$slug`), never string-built.

## Acceptance criteria

1. `/courses/nextjs-app-router-in-depth` renders the breadcrumb, hero, outcomes, outline and progress strip from Sanity data:
   - The meta row reads "Intermediate · 1h 59m · 4 modules · 18.2k students", from the seeded lesson durations (7,169 s in total).
   - The four outcomes show layers, workflow, gauge and rocket icons.
   - The outline lists 4 modules: 20m, 33m, 33m, 34m.
2. At 1024 px a screenshot lines up with the mockup's layout within a few px per element in the table (allowing for different copy lengths).
3. Clicking a module row expands its lessons (number, title, mm:ss, Free preview on lesson 1.1), and each lesson links to `/lessons/<slug>`. Keyboard Enter and Space toggle the rows.
4. "Show all N modules" appears only for courses with more than 6 modules. No seeded course has more than 6, so this is checked with a temporary local override during dev and then reverted.
5. Both CTAs say "Start Learning" and go to the first lesson, and the strip shows "0% complete".
6. Bookmark toggles its icon and `aria-pressed`.
7. `/courses/does-not-exist` returns the 404 page.
8. All 10 seeded course slugs prerender in `next build`. Type check, lint and build pass.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`, to confirm `/courses/[slug]` is prerendered for all 10 slugs.
- Dev server, then headless Chrome screenshots of a course page at 1024, 1440 and 375 px. Run the pixel script against the mockup at 1024 px, and check horizontal overflow at 375, 640, 768 and 1024 px. Take a quick screenshot of `/` to confirm the home page is unchanged.
- Token scan: the read token value appears in nothing under `.next/static`.

## Manual test steps

1. `npm run dev`, then open http://localhost:3000/ and click "Next.js App Router in Depth" (or go to http://localhost:3000/courses/nextjs-app-router-in-depth).
2. At about 1024 px wide, compare with `design/vertex-course.png` side by side.
3. Check that the title, summary, level, duration, module count and student count match the course in Studio.
4. Click "Routing and Layouts" in Course Content. Its three lessons appear with lesson numbers, durations and "Free preview" on 1.1. Click it again to collapse it. Tab to a row and press Enter.
5. Hover "Start Learning": the URL preview is `/lessons/<first-lesson-slug>` (a 404 for now). Click Bookmark: the icon fills. Click again: it clears.
6. In Studio, edit the course summary and publish. The open page updates without a reload.
7. Narrow to about 375 px: the hero stacks, outcomes go to one column, the progress strip stacks, and nothing scrolls sideways.
8. Open http://localhost:3000/courses/nope: 404.

## Implementation notes (added after building)

**Calibration.** I checked this with headless Chrome at 1024 px, swapping the mockup's copy into the rendered DOM for the measurement only. That made a one-line title, the mockup's outcomes and the module titles directly comparable.

Our header line is 9 px lower than the mockup's (96 vs 87). That comes from the shared shell and is unchanged. After allowing for it, every element top is within 0 to 2 px of the mockup: breadcrumb, image, pill, title, summary, meta row, CTAs, outcomes panel, cards, "Course Content", list, and the 60 px row pitch.

**Sizes after calibration.** These are width-fitted, because the mockup's face is narrower than Inter, as on the home page:
- Title Playfair 45 / 56 medium. Summary 16.5 / 31. Meta 12 px.
- Section headings 20.5 px. Outcome title 17 px, description 14 / 25.
- Module title 14 px, summary 12 px, duration 12.5 px.
- Show all 14 px, progress labels 12 / 13.5 px.
- Buttons use the new `cta` size (52 px, 15 px text), not the 16 px first planned.

**Deviations and refinements:**
- The outcome grid goes to 2 columns at `lg` (1024), not `md`. At 768 the cards were about 300 px wide and the copy wrapped every 2 to 3 words.
- Lesson durations line up with the module duration column, not the chevron edge.
- Positioned elements paint in DOM order, so the footer bars covered the bottom of the module list. The outline wrapper is now `relative z-10`, which also keeps the straddling "Show all" button clickable over the strip's top padding.
- The Free preview badge is `whitespace-nowrap`, because on mobile it broke inside the label.
- Token orange instead of the mockup's coral, and a 12 px button radius, as on the home page.

**Verified behavior:**
- Through the DevTools protocol on `/courses/nextjs-app-router-in-depth`:
  - The meta row reads "Intermediate · 1h 59m · 4 modules · 18.2k students", and the modules read 20m, 33m, 33m and 34m.
  - The headings are H1, H2, H3×4, H2.
  - Both CTAs point to `/lessons/nextjs-app-router-in-depth-file-system-routing`, and the progress bar reports `aria-valuenow=0`.
  - Bookmark `aria-pressed` cycles false → true → false.
  - Opening module 1 lists 1.1 to 1.3 with "Free preview" on 1.1, linking to `/lessons/<slug>`.
- With the threshold temporarily set to 2 (since reverted to 6):
  - "Show all 4 modules" straddles the list's bottom border, 6.5 px above the strip, matching the mockup.
  - Its lower half receives clicks.
  - Clicking it shows all 4 modules, sets `aria-expanded="true"`, and changes the label to "Show fewer modules".
- `/courses/does-not-exist` → 404. The course `<title>` is "<Course> · Vertex".
- No horizontal overflow at 375, 640, 768, 1024 or 1440 px.

**Check results:**
- `tsc --noEmit` exit 0.
- `eslint` exit 0.
- `next build` exit 0. `/courses/[slug]` ◐ is prerendered for all 10 seeded slugs, with a 1y revalidate driven by Live events.
- Token scan: the read token's value and name each appear in 0 files under `.next/static`.
