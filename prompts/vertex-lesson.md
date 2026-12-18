# Implementation prompt: Lesson Page

## Goal

Build `/lessons/[slug]` from `design/vertex-lesson.png`, wired to the seeded Sanity content through the existing `getLesson()` getter. The lesson video plays on the page in the provider's own embedded player, and it starts at `?t=<seconds>` when that parameter is present.

The page has these regions:

1. **Sidebar (left, 265 px)**:
   - "Back to course".
   - The course tile: icon, title and progress.
   - A "Module N of M" toggle.
   - The course outline. Modules before the current one are joined by a timeline. The current module is highlighted and open, with its lessons listed ("Now playing" on this lesson). Later modules are divided rows that each expand to list their lessons.
2. **Main column**:
   - Breadcrumb: All Courses › Course › Module › Lesson.
   - The "LESSON 5.1" pill, the Playfair title and a square Bookmark button.
   - The subtitle.
   - A meta row: lesson duration, course level, and student count.
   - The video.
   - Tabs: **Lesson Content** and **Notes**.
3. **Lesson Content tab**:
   - Overview.
   - "In this lesson you will:", with check-circle key points.
   - Pro Tip.
   - Resources, as 3-column cards.
4. **Footer bar** (full frame width): "Previous Lesson" plus that lesson's title and duration on the left, then the same for "Next Lesson" with the button on the right.

Out of scope:
- Progress tracking: records, the server route, real percentages, check marks and resume position.
- Persisted bookmarks.
- Video ingestion (video documents, chapters, transcripts) and search.
- The `lesson_completed` event. It belongs to progress tracking.

## Skills and docs read

- `AGENTS.md` §2, §3, §5, §7, §8, §9, §12, §13, §14.
- `sanity-best-practices`:
  - `references/portable-text.md`: use `PortableText` from `next-sanity` with a typed `components` object.
  - `references/groq.md`.
- `portable-text-serialization`: a component map for blocks, lists and marks, plus plain-text extraction.
- `prompts/vertex-course.md`, `prompts/vertex-home.md` and `prompts/vertex-design-system.md`. These cover the measuring and calibration approach, token orange instead of the mockup's coral, Playfair for headings, the 0% progress decision and the presentational bookmark.
- `node_modules/next/dist/docs/`:
  - `messages/blocking-route.md`: with `cacheComponents`, `searchParams` must be read inside `<Suspense>`.
  - `messages/instant-shell-url-data.md`: pass the `searchParams` promise to a suspended child so the rest of the route stays in the shared App Shell.
  - `messages/next-prerender-client-hook.md`.

## Code inspected

- **Next 16.5, React 19.3, Tailwind 4.3**, with `cacheComponents` and `partialPrefetching` on.
- The shell is `app/(site)/layout.tsx`: a 966 px frame with `SiteHeader`.
- The course page `app/(site)/courses/[slug]/` already links each lesson to `/lessons/<slug>`. It awaits `params` at the top and prerenders through `generateStaticParams`. The lesson page follows the same pattern.
- `lib/lessons.ts` `getLesson(slug)` returns:
  - The lesson: `videoUrl`, `duration` (seconds), `studentCount`, `thumbnail` (with lqip and hotspot), `keyPoints`, `notes` (`RichText`), `proTip`, `resources[]` (`type` is pdf, article, documentation, repository, video or link).
  - The `course`, found by reverse reference: title, slug, icon, instructor, and modules numbered by `numberOutline`.
  - The lesson's `position` (`moduleNumber`, `moduleTitle`, `lessonNumber`).
  - `getLessonSlugs()` also exists.
- The `LESSON_QUERY` course projection lacks `level`, which the meta row needs.
- `lib/format.ts` has `formatDuration`, `formatTimestamp` and `formatCount`.
- `lib/outline.ts` numbers the outline and finds the lesson's position.
- UI to reuse:
  - `Breadcrumbs`, `Badge`, `Button`, `ProgressBar` and `cn`.
  - Icons: `ClockIcon`, `SignalIcon`, `UsersIcon`, `BookmarkIcon`, `CheckCircleIcon`, `ChevronDownIcon`, `ExternalLinkIcon`, `FileTextIcon`, `PlayCircleIcon` and `ArrowRightIcon`.
  - No icon exists yet for arrow-left, lightbulb, GitHub, link or a solid play triangle.
  - `ResourceCard` is the design-system card. Its layout differs from the lesson mockup (the icon tile sits on the left, and the external-link icon on the right), so the page gets its own resource tile. The shared card stays unchanged.
- The Studio schema accepts YouTube, Vimeo and Bunny URLs. **All 120 seeded lessons are YouTube** (`watch?v=` URLs), and each has an uploaded `thumbnail` asset.
- The seeded `notes` are one intro paragraph, then an h2 "What this lesson covers" with bullets that repeat `keyPoints`, then an outro paragraph.
- PostHog runs in the browser (`instrumentation-client.ts`, `/ingest` proxy). Existing events use the `posthog.capture("snake_case", {...})` style.
- `next.config.ts` has no CSP. Images are allowlisted only for this project's Sanity CDN.

## How the mockup was measured

The mockup is 1024 × 1536 px, read 1:1 as a 1024 px viewport in the same shell. A pixel scan of the PNG gives the starting values below. After the build I screenshot at 1024 px in headless Chrome, run the same scan, and adjust until each edge is within a few px. The header line sits 9 px lower than the mockup's because the shared shell is unchanged, as on the course page.

| Element | Mockup (1024 px) |
|---|---|
| Sidebar | A bordered column at x 46–311 (265 wide, 15 px inset from the frame), from under the header down to y ≈ 1327. Left, right and bottom `line` borders |
| Back to course | y ≈ 128, x = 70. Orange arrow and Playfair-ish 15 px orange label |
| Course block | 52 px rounded icon at (71, 170). Title about 13.5 px medium. "35% complete" about 11.5 px `neutral-500`. Bar about 70 × 4. `line` divider at y = 235 |
| Module N of M | Row at y ≈ 259, about 12.5 px medium, chevron at the right |
| Module rows | 28 px circled number at x ≈ 75. Title about 12.5 px medium, duration about 11.5 px `neutral-500`. About 66 px pitch. The modules up to the current one are joined by a 1 px line. The current module has a filled orange circle, a soft orange-tinted background (y 548–873) and an up-chevron. Later modules have `line` dividers (about 64 px pitch) and down-chevrons |
| Current module lessons | Dot timeline at x = 75. Title about 12 px. Current lesson: orange dot, "Now playing" orange, and a 24 px filled orange play disc at the right. Others: hollow dot, muted title, duration |
| Main column | x 311–993. Content x = 347–957 (36 px side padding) |
| Breadcrumb | y ≈ 128, about 12 px |
| Lesson pill | (347, 172), about 19 px tall, uppercase about 10 px, tracking |
| Title | Playfair about 40 / 48 px medium, top ≈ 210 |
| Bookmark | 39 × 40 at (918, 213), radius about 8, `line` border, 18 px orange outline icon |
| Subtitle | About 14.5 / 26 px `neutral-500`, max width about 460, top ≈ 268 |
| Meta row | y ≈ 350. 16 px icons and about 11.5 px text, items about 30 px apart |
| Video | 610 × 343 (16:9) at (347, 385), radius about 12, black |
| Tabs | Labels Playfair about 14 px at y ≈ 777 (active orange, inactive `neutral-700`). Active underline 2 px orange, 97 wide. `line` rule at y = 798 across the content width |
| Lesson Content | Inset 18 px (x = 366). "Overview" Playfair about 17 px. Body about 13 / 23 `neutral-500`. `line` rules between sections. "In this lesson you will:" about 13 px medium. Key points use an 18 px orange check-circle, text about 13 px, 32 px pitch |
| Pro Tip | Box at (366, 1157), about 570 × 100, radius 8, `primary-100`-ish fill, faint orange border. Orange lightbulb outline, "Pro Tip" Playfair about 13 px, body about 11.5 / 20 |
| Resources | "Resources" Playfair about 15 px at y ≈ 1305. 3 cards (each about 188 × 96, 10 px gap) at y = 1333. Icon tile 26 px tinted, title about 11 px medium, description about 9.5 px `neutral-500`, external-link icon at the right |
| Footer | `line` top border at y = 1443, spanning the frame. Previous: 158 × 44 tertiary button at (57, 1465), arrow left, then the title and duration at x = 243. Next: 150 × 44 primary at (814, 1465), title and duration right-aligned before it |

Text sizes get width-fitted during calibration, as on the course page, because the mockup's face is narrower than Inter.

## Decisions

### Route and rendering

- `app/(site)/lessons/[slug]/page.tsx` is a Server Component.
  - `generateStaticParams()` returns `getLessonSlugs()`, so all 120 seeded lessons prerender.
  - `generateMetadata()` sets the title to the lesson title and the description to the subtitle.
  - An unknown slug calls `notFound()`.
- `searchParams` is **not** awaited in the page. Its promise goes to `<LessonVideo>` inside `<Suspense>`, with the poster as the fallback. The rest of the page stays in the static, shared shell, and only the video slot depends on the URL.
- Client components:
  - The sidebar toggles: the module list and module rows.
  - The tabs.
  - The bookmark.
  - The video player.
  - A small `LessonViewTracker`.
- Everything else renders on the server. Portable Text renders on the server, and its output goes to the tabs as a `ReactNode`.

### Data (one GROQ change)

`LESSON_QUERY` gains two fields:
- `"intro": pt::text(notes[style == "normal" && !defined(listItem)][0])`, the first plain paragraph of the notes.
- `level` in the course projection.

Then I run `npm run typegen` in `studio/`. `getLesson()` adds:
- `level` → label, through the existing map, exported from `lib/courses.ts` as `courseLevelLabel()`.
- `subtitle`: the first sentence of `intro`.
- `previous` and `next`: the adjacent lessons in flattened outline order, crossing modules, each with title, slug and duration.

| UI | Source |
|---|---|
| Subtitle | The first sentence of `intro` (your choice). Hidden when there are no notes |
| Overview | `intro` (the full first paragraph). The section is hidden when there is none |
| Notes tab | The full `notes` Portable Text: h2, h3, blockquote, bullet and number lists, strong, em, code and links. Links to other sites open in a new tab with `rel="noopener noreferrer"`. Empty state: "No notes for this lesson yet." |
| Key points | `keyPoints[]` |
| Pro Tip | `proTip`. Hidden when empty |
| Resources | `resources[]`, with an icon per `type`: documentation, article and pdf use FileText; repository uses GitHub; video uses PlayCircle; link uses Link. Hidden when empty |
| Pill | `Lesson ${position.lessonNumber}` |
| Meta | `formatDuration(round(duration / 60))` (at least 1m), the course level, and `studentCount.toLocaleString("en-US")` students (hidden when null). This matches "3,426 students" in the mockup, which uses full digits rather than "3.4k" |
| Breadcrumb | All Courses → `/courses`, the course → `/courses/<slug>`, the module title (not a link), and the lesson (current) |
| Sidebar | `course.icon` (logo or cover), course title, "Module {n} of {count}", and modules with their summed durations. The module duration logic moves from the course page into `lib/outline.ts` as `moduleDurationSeconds()`, which the course page then reuses with the same output |
| Lesson durations | Sidebar, footer and meta all use `formatDuration` minutes ("21m"), as in the mockup |
| Footer | Previous and next lesson title and duration. A button with no target renders disabled. In the mockup the footer shows module names and durations ("Server Components 1h 42m"), but the buttons say "Previous Lesson" and "Next Lesson", so I use the adjacent lessons |

A lesson that no published course uses (`course` is null) renders without the sidebar, footer or pill. Its breadcrumb is All Courses › Lesson.

### Video (provider embed, no custom player)

- `lib/video.ts` is pure and shared. `parseVideoUrl(url)` returns one of:
  - `{ provider: "youtube", id }`, from `watch?v=`, `youtu.be/`, `/embed/`, `/shorts/` and `/live/` URLs.
  - `{ provider: "vimeo", id, hash? }`.
  - `{ provider: "bunny", libraryId, videoId }`, from `iframe.mediadelivery.net/embed|play/<lib>/<id>`.
  - Anything else returns null.
- `?t=` handling: the page reads `t`. It is accepted only as an integer from 0 up to less than the lesson duration. Otherwise it is ignored and playback starts at 0.
- **Facade, then embed.** The slot first shows the lesson `thumbnail` (next/image from the Sanity CDN, blur placeholder) in the 16:9 rounded black box. Over it sits a centered play button with the accessible name "Play video: <title>". When `t > 0`, a chip reads "Starts at 12:45".
- Clicking it mounts the provider's player in place, with autoplay and the start second:
  - **YouTube:** the official IFrame Player API (`https://www.youtube.com/iframe_api`, loaded once and on demand) on the `youtube-nocookie.com` host, with `playerVars { start, autoplay: 1, rel: 0, playsinline: 1 }`. The API also provides the play and progress events below.
  - **Vimeo:** `player.vimeo.com/video/<id>?autoplay=1#t=<t>s`.
  - **Bunny:** `iframe.mediadelivery.net/embed/<lib>/<id>?autoplay=true&t=<t>`.
  - All iframes use `allow="autoplay; fullscreen; picture-in-picture; encrypted-media"` and `allowFullScreen`, and have a title.
- The mockup's control bar (time, scrubber, 1x, CC, settings, fullscreen) is **the provider's own controls**. AGENTS §7 forbids a custom player, so the bar is not drawn.
- With no parseable URL, the poster stays and shows "Video unavailable", and there is no play button.
- AGENTS §9: Vimeo and Bunny get a playback case here, but none of the three providers counts as "supported" for search until the ingestion pipeline exists for it.

### Analytics (PostHog, AGENTS §7)

| Event | When | Properties |
|---|---|---|
| `lesson_viewed` | On mount of the lesson page | `lesson_slug`, `course_slug`, `lesson_number`, `free_preview` |
| `video_played` | The first time playback starts (YouTube `PLAYING`; Vimeo and Bunny on facade click) | `lesson_slug`, `provider`, `start_seconds` |
| `video_progress` | YouTube only. Once each at 25, 50, 75 and 100 % watched, checked every 5 s while playing | `lesson_slug`, `percent`, `position_seconds` |
| `lesson_bookmark_toggled` | Bookmark click | `lesson_slug`, `bookmarked` |
| `lesson_tab_changed` | Tab switch | `tab` |
| `lesson_nav_clicked` | Previous or next click | `direction`, `to_lesson_slug` |

No user data goes in the properties. The Clerk identity is already attached by `instrumentation-client.ts`.

### Progress (as on the course page)

Progress tracking isn't built yet. The sidebar shows a real **"0% complete"** and an empty bar. The trailing icon on every module row is a chevron (no check marks).

The sidebar takes `progress: { percent: number; completedLessonIds: string[] }`. When a module's lessons are all in `completedLessonIds`, the row shows the orange check-circle as in the mockup. The page passes `{ percent: 0, completedLessonIds: [] }`, so the progress feature can plug in without touching the markup. No number is invented.

### Bookmark and Notes

- Bookmark: a presentational toggle (`aria-pressed`), not persisted, the same as the course page.
- The Notes tab shows the stored notes read-only. Nothing is written.

### Sidebar behavior

- Module rows:
  - Each row is a `<details>`/`<summary>`, as on the course page. The current module starts open.
  - Rows before the current one are timeline-joined with no dividers. Rows after it are divided (this matches the mockup's structure).
  - The lesson rows inside are links to `/lessons/<slug>`. The current one has `aria-current="page"`.
- The "Module N of M" toggle is a `<button aria-expanded aria-controls>` that shows or hides the module list. It starts open at `lg` and up and collapsed below. A CSS `max-lg:hidden` class on first render avoids a flash on mobile, and `useSyncExternalStore` on `(min-width: 1024px)` sets the expanded state.

### Styling

- Token orange (`primary-500/600`) is used instead of the mockup's coral, and the tinted orange surfaces use `primary-100`.
- Buttons keep the design-system 12 px radius, except the 39 × 40 bookmark (8 px, as drawn).
- Playfair is used for the title, "Back to course", tabs, "Overview", "Pro Tip" and "Resources". Inter is used for body text, as on the course page.

### Files

| File | Change |
|---|---|
| `lib/sanity/queries.ts` | `LESSON_QUERY`: add `intro` and the course `level` |
| `sanity.types.ts` | Regenerated by TypeGen |
| `lib/courses.ts` | Export a `courseLevelLabel(level)` helper, used by the existing code and by the lessons getter |
| `lib/outline.ts` | Add `moduleDurationSeconds(module)` and `adjacentLessons(modules, lessonId)` |
| `lib/lessons.ts` | Add `level`, `subtitle`, `previous` and `next` to `getLesson()` |
| `lib/video.ts` (new) | `parseVideoUrl`, `parseStartSeconds` and the embed URL builders (pure, no server-only imports) |
| `app/(site)/courses/[slug]/page.tsx` | Use `moduleDurationSeconds()`. Output unchanged |
| `app/(site)/lessons/[slug]/page.tsx` (new) | Params, metadata, `notFound`, and the layout grid (sidebar, main and footer) |
| `app/(site)/lessons/[slug]/_components/lesson-sidebar.tsx` (new, client) | Back link, course block, Module toggle, and the outline rows |
| `app/(site)/lessons/[slug]/_components/lesson-header.tsx` (new) | Pill, title, bookmark, subtitle and meta |
| `app/(site)/lessons/[slug]/_components/lesson-bookmark.tsx` (new, client) | The icon-button toggle |
| `app/(site)/lessons/[slug]/_components/lesson-video.tsx` (new) | A server wrapper that awaits `searchParams`, parses `t` and renders the player. It also exports the poster fallback |
| `app/(site)/lessons/[slug]/_components/video-player.tsx` (new, client) | Facade, provider embeds, YouTube IFrame API, and the video events |
| `app/(site)/lessons/[slug]/_components/lesson-tabs.tsx` (new, client) | An accessible tablist (arrow keys, `aria-selected`, `aria-controls`). The panels come in as server-rendered nodes |
| `app/(site)/lessons/[slug]/_components/lesson-content.tsx` (new) | Overview, key points, Pro Tip and Resources |
| `app/(site)/lessons/[slug]/_components/lesson-notes.tsx` (new) | The `PortableText` component map |
| `app/(site)/lessons/[slug]/_components/lesson-footer.tsx` (new, client for the click events) | Previous and next |
| `app/(site)/lessons/[slug]/_components/lesson-view-tracker.tsx` (new, client) | `lesson_viewed` |
| `components/ui/icons.tsx` | Add `ArrowLeftIcon`, `LightbulbIcon`, `GithubIcon`, `LinkIcon` and `PlayIcon` (a solid triangle), on the same 24-grid spec |

### Responsive (no mobile reference)

- **`lg` and up (≥ 1024):** sidebar and main side by side, exactly as in the mockup.
- **Below `lg`:**
  - The sidebar stacks above the main column, full width.
  - "Back to course" and the course block stay visible, and the "Module N of M" toggle collapses the outline by default.
  - The breadcrumb wraps. The title steps from 40 to 32 to 28 px.
  - The video stays full-width 16:9.
  - Resources go to 2 columns at `sm` and 1 column below that.
  - In the footer, the title and duration texts hide below `sm`, and the buttons split the row.
- No horizontal scroll from 375 px up.

## Assumptions

- The start-seconds parameter is named `t`. Search results will link to `/lessons/<slug>?t=<seconds>`.
- "Lesson Content", "Notes", "Overview", "In this lesson you will:", "Pro Tip", "Resources", "Previous Lesson", "Next Lesson", "Now playing" and "Back to course" are static UI copy.
- The free preview flag is display only (AGENTS §7). The lesson page is public, like browsing.

## Requirements

- Every value comes from Sanity through `getLesson()`. Nothing is hardcoded from the mockup's Next.js course, and no count, duration, timestamp or percentage is invented.
- No new npm dependencies. `PortableText` comes from `next-sanity`.
- There is no client-side Sanity access and no token in the browser. The client components receive plain serializable props.
- Accessible markup:
  - One `<h1>` (the lesson title). `<h2>` for Overview, "In this lesson you will", Resources and the Notes headings, which are demoted one level inside the tab.
  - Tabs follow the WAI-ARIA tabs pattern.
  - The sidebar is a `<nav aria-label="Course outline">`.
  - Every iframe has a title.
  - Decorative icons are `aria-hidden`.
  - Focus rings are visible on every control.
- `/`, `/courses` and `/courses/[slug]` render unchanged.

## Security considerations

- Reads stay server-only through `fetchPublished` and the existing Viewer token. No new env vars.
- Embeds load only from fixed provider hosts. Ids come from `parseVideoUrl` and are checked against `[A-Za-z0-9_-]` (YouTube and Vimeo) or UUID and numeric (Bunny) before they go into a URL. The raw Sanity URL is never put into an `src`.
- `t` is parsed as an integer and bounded by the lesson duration. Any other value is ignored.
- Portable Text links render only `http`, `https` and `mailto` hrefs (the schema rule, re-checked at render). External links get `rel="noopener noreferrer"`. No raw HTML is rendered.
- Resource URLs open in a new tab with `noopener noreferrer`, and only `http(s)` URLs are rendered as links.
- The YouTube API script loads from `www.youtube.com` only after the learner clicks play.
- No writes and no user data are read. The bookmark and tab state are local only.

## Acceptance criteria

1. `/lessons/nextjs-app-router-in-depth-file-system-routing` renders:
   - Breadcrumb: All Courses › Next.js App Router in Depth › Routing and Layouts › File-system routing and the app directory.
   - The "LESSON 1.1" pill.
   - A meta row of "6m · Intermediate · 18,240 students".
   - The poster.
   - The sidebar: "Module 1 of 4", with module 1 open, lesson 1.1 "Now playing", and "0% complete".
   - The tabs.
   - Previous disabled. Next goes to lesson 1.2.
2. Clicking play loads the YouTube player in place and the video plays on the page, with no navigation to YouTube. `video_played` is captured.
3. `?t=60` shows "Starts at 1:00" on the poster, and playback starts at 1:00. `?t=abc` or `?t=99999` is ignored and playback starts at 0.
4. The Notes tab shows the full notes (intro, the "What this lesson covers" heading, the bullets and the outro). Arrow keys move between tabs.
5. A middle lesson (for example 2.1) shows the module-2 timeline, with the earlier module joined above it. Previous goes to 1.3 (across modules).
6. Module rows expand and collapse. On narrow screens "Module N of M" toggles the outline, which starts collapsed.
7. At 1024 px, the layout lines up with the mockup within a few px per element in the table, allowing for different copy lengths and the shell's 9 px header offset.
8. `/lessons/does-not-exist` → 404.
9. All 120 lesson slugs prerender in `next build`. Type check, lint and build pass, and the course page still shows the same module durations.

## Checks to run

- `npm run typegen` in `studio/`, after the query change.
- `npx tsc --noEmit` and `npm run lint` at the repo root.
- `npm run build`. Confirm `/lessons/[slug]` prerenders, and that the read token's value appears in no file under `.next/static`.
- Dev server, then headless Chrome screenshots at 1024, 1440 and 375 px. Run the pixel scan against the mockup at 1024. Check for horizontal overflow at 375, 640, 768 and 1024. Check `?t=` and the play click in the browser.

## Manual test steps

1. `npm run dev`, then open http://localhost:3000/courses/nextjs-app-router-in-depth and click "Start Learning".
2. Compare with `design/vertex-lesson.png` at about 1024 px wide.
3. Click the play button: the YouTube player loads in the frame and plays.
4. Open http://localhost:3000/lessons/nextjs-app-router-in-depth-file-system-routing?t=60. The poster reads "Starts at 1:00". Press play: it starts at 1:00.
5. Click **Notes**: the full lesson notes appear. Click **Lesson Content** to switch back.
6. Click **Next Lesson**: lesson 1.2 opens, with the sidebar's "Now playing" moved to it. Click **Previous Lesson** to go back.
7. In the sidebar, expand module 3 and click one of its lessons. Click "Back to course" to return to the course page.
8. Click Bookmark: the icon fills. Click again: it clears.
9. In Studio, edit this lesson's pro tip and publish. The open page updates without a reload.
10. Narrow to about 375 px: the sidebar stacks on top with the outline collapsed. "Module 1 of 4" expands it. Nothing scrolls sideways.
11. In PostHog Activity (dev), check that `lesson_viewed`, `video_played` and `video_progress` arrive.

## Implementation notes (added after building)

**Calibration.** Measured with headless Chrome at 1024 px against text ink bands in the mockup. The shell header sits 10 px lower than the mockup's, and the seeded titles are longer (the breadcrumb wraps to two lines and the title to two). Allowing for both, the pill, title, subtitle, meta row, video, tabs, Overview, key points, Pro Tip, Resources and the sidebar rows each fall within 0 to 3 px of the mockup.

**Deviations and refinements:**
- The footer buttons size to their content, with minimum widths of 158 and 150 px, instead of fixed widths. Inter is wider than the mockup's face, and a fixed width squeezed the arrow icon.
- The "Module N of M" chevron points down while the outline is open (as drawn) and right when it is collapsed.
- The bookmark top lines up with the title's cap height (`mt-[7px]`), as in the mockup.
- The poster is not dimmed.
- On mobile the footer buttons shrink and pad less, so the pair fits at 375 px.
- The YouTube iframe gets its title as soon as the API creates it. YouTube's own "YouTube video player" title would otherwise stay until `onReady`.

**Verified behavior:**
- In headless Chrome on `/lessons/nextjs-app-router-in-depth-file-system-routing?t=60`:
  - The play button is named "Play video: … , from 1:00", and the poster chip reads "Starts at 1:00".
  - Clicking it mounts the YouTube IFrame API player with `start=60&autoplay=1` on `youtube-nocookie.com`, titled "Lesson video: …".
  - ArrowRight moves to the Notes tab and focuses it. Notes shows the full Portable Text.
  - Headings: H1, then H2 for Overview, "In this lesson you will", Resources, and the notes' H2.
- In real Chrome, the video plays in the page frame, and PostHog logged `send "video_played"`. Headless Chrome is filtered as a bot by PostHog, so `lesson_viewed` is visible there only as "not captured (bot)".
- `/lessons/nextjs-app-router-in-depth-server-components` (2.1): module 1 is joined above the current module 2. Previous goes to 1.3, across modules, and Next goes to 2.2.
- At 375 px the outline starts collapsed (`display: none`) under "Module 2 of 4".
- No horizontal overflow at 375, 640, 768 or 1024 px.
- `/lessons/does-not-exist` returns 404.
- The course page module durations are unchanged (20m, 33m, 33m, 34m).

**Check results:**
- `npm run typegen` (studio): 8 queries regenerated.
- `tsc --noEmit` exit 0. `eslint` exit 0.
- `next build` succeeded: `/lessons/[slug]` ◐ prerendered for all 120 lessons (140 static pages).
- Token scan: the read token's value and name each appear in 0 files under `.next/static`.
