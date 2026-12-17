# Implementation prompt: All Courses page (`/courses`)

## Goal

A simple catalog page at `/courses` that lists every published course from Sanity. Today these links 404: the home page's "Explore Courses" and "View all courses", the header's "Courses" nav item, and the course page breadcrumb's "All Courses".

There is no mockup for this page, so it reuses the home page's "All Courses" section as-is: same heading style, same `CourseTile` grid, same shell. Nothing is restyled.

Out of scope: search, category or level filters, sorting controls, pagination, PostHog catalog-view events (PostHog isn't installed yet), and progress marks on tiles (progress isn't built yet).

## Skills and docs read

- `AGENTS.md` §3 (no reference image, so reuse existing patterns and don't design), §5 (pages are read-only, server-side Sanity reads), §7, §14 (keep it small).
- `prompts/vertex-home.md` (grid breakpoints, tile sizes, section insets).

## What I inspected

- `app/(site)/page.tsx`: the "All Courses" section is a Playfair 25 px `h2` and a `ul` grid (`gap-4 md:grid-cols-2 lg:grid-cols-3`) of `CourseTile`s with section padding `px-5 pt-11 sm:pr-14 sm:pl-13`. Below it come the "New courses and lessons added every week" strip and `FooterBars`.
- `lib/courses.ts` `getCourses()` returns all published courses through the cached `fetchPublished`, popular first. Tiles show the logo (`coalesce(icon, cover)`), level, duration and module count.
- `components/site-header.tsx` takes `active?: "courses" | "my-learning"`, but `app/(site)/layout.tsx` never passes it.

## Decisions

- `app/(site)/courses/page.tsx` is a Server Component, prerendered (Partial Prerender like `/`), with `metadata.title` "All Courses".
- Layout, top to bottom:
  - The breadcrumb "Home › All Courses", in the course page's style and position.
  - An `h1` "All Courses", in the home section's Playfair style, with a muted "N courses" count beside it on the right, in the "Course Content" header style.
  - The same tile grid as the home page.
  - `FooterBars` at the bottom, as on the other learner pages.
- The grid markup is shared rather than copied. The home section's `<ul>` moves into a small `components/cards/course-grid.tsx` (`CourseGrid({ courses })`), which the home page and `/courses` both use. The home page renders exactly as before.
- Empty state: when there are no courses, a single muted line, "No courses yet. Check back soon."
- The header's "Courses" link is not highlighted. The layout is shared and the home mockup shows neither nav item active. Highlighting it would need the layout to read the pathname, which is more than "simple".

## Files

| File | Change |
|---|---|
| `components/cards/course-grid.tsx` (new) | The tile grid, extracted from the home page |
| `app/(site)/page.tsx` | Use `CourseGrid` (no visual change) |
| `app/(site)/courses/page.tsx` (new) | The catalog page |

## Security considerations

Read-only: server-side `getCourses()` through the existing cached, server-only client. No new env vars, tokens or client JS.

## Acceptance criteria

1. `/courses` lists all 10 seeded courses as tiles with their logos, links to `/courses/<slug>`, and shows "10 courses".
2. "Explore Courses", "View all courses", the header's "Courses" and the course breadcrumb's "All Courses" all land on it.
3. `/` is visually unchanged (pixel diff at 1024 px before and after).
4. No horizontal overflow at 375, 768 and 1024 px.
5. `tsc`, lint and `next build` pass, and `/courses` prerenders.

## Checks to run

`npx tsc --noEmit`, `npm run lint`, `npm run build`, headless screenshots of `/courses` (375, 768 and 1024 px), and a `/` pixel diff.

## Commits

No AI attribution:

1. `refactor(home): extract the course tile grid`
2. `feat(catalog): add all courses page`
3. `docs: add all courses page prompt`

## Manual test steps

1. Open http://localhost:3000/ and click "View all courses": you land on `/courses` with 10 course tiles.
2. Click a tile: the course page opens. Click "All Courses" in its breadcrumb: you're back on `/courses`.
3. Narrow to 375 px: the tiles stack into one column.

## Implementation notes (added after building)

- **Layout.** The page uses the course page's insets (`sm:pl-[36px] sm:pr-[46px]`), so the breadcrumb lands where it does on a course page. The tiles are therefore about 12 px wider than on the home page (the same `CourseTile` component), with the meta row still on one line.
- **Home unchanged.** I screenshotted `/` at 1024 px before and after extracting `CourseGrid`. The pixel diff bounding box is `None`, meaning identical.
- **Verified with headless Chrome** at 375, 768 and 1024 px:
  - 10 tiles linking to `/courses/<slug>`, and the count reads "10 courses".
  - `document.title` is "All Courses · Vertex", and the breadcrumb "Home" links to `/`.
  - No horizontal overflow.
- **Checks.**
  - `tsc` exit 0 and `eslint` exit 0.
  - `next build` exit 0. `/courses` ◐ is prerendered with a 1y revalidate driven by Live events, and all 10 course pages still prerender.
  - Studio `npm run seed:check` passes all checks, after the Docker logo change.
