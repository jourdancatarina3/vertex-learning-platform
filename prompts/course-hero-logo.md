# Implementation prompt: show the course logo in the course page hero

## Goal

On `/courses/[slug]`, the hero box (279 × 326 on desktop) should show the **course logo** the way the mockup does: the box is filled edge to edge with the logo's background, and the logo's glyph (the big "N") sits centered. The cover photo becomes the fallback for courses without a logo.

Out of scope: the course tiles (they already use the logo), the logo files and seed, and any schema change.

## Skills and docs read

- `AGENTS.md` §3 (match the reference), §5 and §12 (server-only reads, no token in the browser).
- `sanity-best-practices` (GROQ projections, TypeGen after a query change).
- `prompts/vertex-course.md` (hero measurements, and the remote pattern rejects image-builder query strings) and `prompts/seed-course-logos.md` (the logo tiles: 72 × 72, a 10 px radius, a solid background, and a glyph inset at least 14 px from each edge).

## What I inspected

- `COURSE_QUERY` only exposes `icon` as the tile helper `coalesce(icon.asset->url, coverImage.asset->url)`. The hero can't tell a real logo from the cover fallback, so it needs a separate `logo` projection.
- `course-hero.tsx` currently picks the cover first, then `icon.src`, inside a `bg-neutral-900` box with `object-cover`.
- Sanity's palette metadata for the SVG logos is **not usable** as the box color. It reports grey `#7c7c7c` for the black Next.js tile and the cyan atom `#77d2e4` for React's dark `#20232A` tile.
- All 10 logos have a solid background band along their left edge, between the rounded corners and the glyph: x < 16 % of the width and y between 14 % and 86 %. The exception is Docker, a whale on a transparent background.

## Decisions

### Filling the box with the logo's own background (no color data needed)

The box gets two layers:

1. **Backdrop:** the same logo as a CSS `background-image`, at `background-size: 600%` and `background-position: 1.4% 50%`.
   - That shows only the logo's left-edge band (about 1.2 % to 17.8 % of its width, and the middle 40 to 60 % of its height). This band is solid tile color for every tiled logo, at any box width or aspect ratio.
   - The result is a box filled with exactly the logo's background (`#0D0D0D` for Next.js, `#3178C6` for TypeScript, and so on).
2. **Logo:** `next/image` with `fill` and `object-contain`, centered. On desktop it renders 279 × 279 in the 279 × 326 box. The bands above and below, and the tile's rounded corners, fall on the same-colored backdrop, so it reads as one full-bleed tile, as in the mockup.

A logo with a transparent background (Docker) has a transparent backdrop, so it sits centered on a white box with the `line` border, matching how it looks on the home cards.

This works for SVG or PNG logos authored later, as long as their edge is a solid background. That is the convention the schema description already implies ("square").

### Data

- `COURSE_QUERY` adds `"logo": icon{ alt, "url": asset->url }`, and I run TypeGen (`studio: npm run typegen`).
- The tile helper `icon` is left unchanged for the cards.
- The hero order becomes **logo → cover → neutral tile**. The cover keeps its `lqip` blur and hotspot `object-position`.

### Files

| File | Change |
|---|---|
| `lib/sanity/queries.ts` | Add `logo` to `COURSE_QUERY` |
| `sanity.types.ts` | Regenerated |
| `app/(site)/courses/[slug]/_components/course-hero.tsx` | `heroImage()` returns a `kind: "logo" \| "cover"`. The logo branch renders the backdrop plus a centered `next/image` with `object-contain` on a white box with the `line` border. The cover branch is unchanged |

## Security considerations

- The logo URL is a public Sanity CDN asset URL, already allowlisted for `next/image`. It is also used in an inline `background-image`, built only from that server-fetched URL, which is quoted and never user input.
- There are no new env vars or tokens, and no client-side fetch.

## Acceptance criteria

1. `/courses/nextjs-app-router-in-depth` at 1024 px: the 279 × 326 box is solid near-black with a centered white "N", and no visible seam where the tile meets the backdrop.
2. TypeScript, Python, PostgreSQL, React and the four hand-drawn logos fill their boxes with their tile color. Docker shows the whale centered on white.
3. At 375 px (a 4:3 box) the backdrop still fills the box, with the logo centered.
4. A course without a logo would fall back to its cover. I check this by temporarily removing `logo` in the hero during dev, then reverting.
5. `tsc`, lint and `next build` pass, and all 10 course pages still prerender.

## Checks to run

- `studio/`: `npm run typegen`.
- Web: `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- Headless screenshots of all 10 course heroes at 1024 px, plus Next.js and Docker at 375 px. I sample the box's corner and edge pixels against the tile color to confirm there's no seam.

## Commits

No AI attribution:

1. `feat(data): expose the course logo on the course query`
2. `feat(course): show the course logo in the hero`
3. `docs: add course hero logo prompt`

## Manual test steps

1. Open http://localhost:3000/courses/nextjs-app-router-in-depth and compare the hero box with `design/vertex-course.png`.
2. Open a few other courses: React (dark tile, cyan atom), Practical Web Security (red), DevOps with Docker and Kubernetes (whale on white).
3. Narrow to 375 px: the hero box spans the width and stays filled.

## Implementation notes (added after building)

- **Docker deviation.** The prompt assumed the Docker whale had a transparent edge. It doesn't: the whale's body reaches the image edge, so the 6× backdrop showed an enlarged slice of whale. With your approval, the Docker logo became a tile like the other nine: white whale on a Docker-blue `#2496ED` tile, the same path in the same tile layout. I re-imported only `course.devops-with-docker-and-kubernetes` (no drafts existed). Its icon is now a 72 × 72 asset.
- **Ring instead of a border.** The 1 px `line` ring is a bottom background layer clipped by the 1 px padding, not a CSS border. Borders paint above backgrounds, so a real border would outline every colored tile. With all 10 logos now tiled, the white fallback layer is never visible. It stays for future transparent logos.
- **Verified with headless Chrome:**
  - All 10 heroes at 1024 px (279 × 326) are solid tile color at all four corners, mid-top and mid-left. The samples match each tile's fill exactly: `#0D0D0D`, `#3178C6`, `#2496ED`, `#20232A`, `#3776AB`, `#4169E1`, `#6D28D9`, `#0F766E`, `#334155`, `#B91C1C`.
  - Next.js and Docker at 375 px (a 335 × 251 box) fill fully with no overflow.
  - The cover fallback, checked by temporarily ignoring the logo and then reverting, renders the cover JPEG with its alt text on the dark box.
- **Checks.** `npm run typegen`: 8 queries. `tsc` exit 0 and `eslint` exit 0. The build runs together with the All Courses page, which follows immediately.
