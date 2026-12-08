# Implementation prompt: Vertex Home Page

## Goal

Build `/` from `design/vertex-home.png`, using the tokens and components from the design system (`prompts/vertex-design-system.md`):

1. A **site shell** for learner pages: hatched side gutters, a centered framed column, and the site header (logo, Courses / My Learning, notifications bell, avatar).
2. The **hero**: "Intelligent Learning" eyebrow, "Search your learning in plain English." headline, subtitle, Explore Courses button, and the large search box with the `⌘ K` hint.
3. **All Courses**: section heading, "View all courses →" link, and a three-card course grid.
4. The **closing strip**: "New courses and lessons added every week." between hairlines, and the decorative orange bars at the bottom.

The desktop layout matches the mockup; below that the page stacks down to 375 px.

Out of scope: Sanity, Clerk, PostHog, the search API and results page, the catalog, course and My Learning pages. Links to those routes are wired but will 404 until those pages exist.

## Skills and docs read

- `AGENTS.md` (sections 2, 3, 5, 7, 8, 13, 14). None of the Sanity, Context MCP or Clerk skills apply. This is UI with placeholder data (see Decisions → Data).
- `prompts/vertex-design-system.md`, for the tokens, components and measurement approach already agreed.
- `node_modules/next/dist/docs/`: `app/api-reference/components/form.md` (`next/form` with a string `action` does a GET plus client navigation, and prefetches by default), `components/image.md` (SVG `src` is served `unoptimized` automatically, with no `dangerouslyAllowSVG`), `file-conventions/route-groups.md`, `config/next-config-js/cacheComponents.md`.

## Code inspected

- Single Next app at the repo root on **Next 16.5 / React 19.3 / Tailwind 4.3**, with `cacheComponents` and `partialPrefetching` on. The separate Studio and web workspaces don't exist yet, so this builds in place, as the design system did.
- `app/page.tsx` is still the create-next-app scaffold. It is unstyled now because the default palette was reset.
- `app/layout.tsx`: Inter and Playfair via `next/font`, with `body` as a flex column.
- `app/globals.css`: color, type, radius and shadow tokens, plus the `hovered:` variant. The tokens used here are `canvas`, `line`, `primary-*`, `neutral-*` and `shadow-*`.
- Reusable pieces: `Logo` (sizes `sm`/`lg`), `Button` (`md`/`lg`, variant `text`), `NavLink` (14 px only), `Input`/`Kbd`/`SearchInput`, `Card`, `CourseCard` (the compact horizontal DS card), and `icons.tsx`. The icons have no arrow, star, plain-file or signal glyph.
- `cn()` only joins class names and does not resolve conflicts. Size changes therefore go through component props, not `className` overrides.

## How the mockup was measured

The mockup is 1024 × 1536 px and was drawn at a different scale from the design-system sheet. Taken **1:1 as a 1024 px desktop viewport**, its text lands on or near the existing type scale: section heading about 28 px, card title about 22 px, card copy about 14 to 15 px, nav about 16 px. Any other scale pushes the hero headline to about 80 to 96 px. Positions and colors were measured with a pixel script (bounding boxes, column and row averages).

After the build, every value below is re-checked by screenshotting `/` in headless Chrome at 1024 px and running the same script on that screenshot. Font sizes and weights are corrected until widths and positions match within a few px. The values are starting points.

| Element | Mockup (1024 px viewport) |
|---|---|
| Gutters | 29 px each side. 45° "/" hairlines in the `line` color, about 9.5 px apart, on `canvas` |
| Frame | 966 px wide including a 1 px `line` border on both sides. Horizontal dividers stop at the frame |
| Header | 96 px tall plus a 1 px `line` bottom border. Content sits about 4 px below center. Logo starts 41 px from the frame edge, avatar ends 32 px from the right edge |
| Logo | Mark 33 × 31, wordmark about 24 px semibold (between the `sm` and `lg` sizes). Logo to nav 62 px |
| Nav | "Courses" and "My Learning", about 16 px medium, `neutral-900`, 44 px apart. Neither is active on `/` |
| Bell / avatar | Bell about 26 px, thin stroke, `neutral-700`. Avatar is a 50 px circle, 22 px after the bell |
| Eyebrow pill | 210 × 40, 68 px below the header. Radius 8, `line` border, faint orange fill. About 13 px semibold uppercase, tracking about 0.16em, orange |
| Headline | Playfair, about 64 / 74 px, weight about 500 (lighter than the 700 display tokens), centered. Breaks after "learning" |
| Subtitle | About 20 / 33 px, `neutral-500`, wraps after "learn and" |
| CTA | 226 × 60, 16 to 18 px medium text, trailing arrow, soft warm shadow |
| Search box | 746 × 84, radius about 16, `line` border, translucent white, faint shadow. 32 px search icon, about 20 px placeholder "Ask anything about your learning...", `⌘ K` key 64 × 44 |
| Hero/courses divider | 1 px `line` at y = 742 |
| Section head | "All Courses" in Playfair about 28 px, 53 px inset. "View all courses →" about 16 px, orange |
| Course cards | 3 columns, 16 px gap, about 275 × 372. Radius about 16, `line` border, translucent white. Padding 27 px sides and 32 px top. 74 px icon tile, Playfair title about 22 px, description about 15 / 24 `neutral-500`. A hairline inset 18 px from the card edges, then a meta row (level, duration, modules) at about 10 to 11 px with 14 to 16 px outline icons |
| Closing strip | 1 px `line` hairlines either side of a 22 px outline star (orange) and about 17 px `neutral-700` text, centered about 77 px below the cards |
| Bars | A 186 px tall block flush with the bottom of the frame: 14 vertical bars fading in from the top, two groups (left 6, right 8) with a gap in the middle. The tallest three also fade toward the bottom |

## Decisions

### Where the written design-system spec and the mockup disagree, the written spec wins

The two images were generated separately and their palettes drift. The mockup's orange is a softer coral (button `#E46D48`, logo `#E26840`, bars salmon), while the sheet writes Primary 500 as `#F97316`. The mockup's CTA corners are about 8 px, while the sheet writes "Radius: 12px" for buttons. I use the **tokens** (`primary-500/600`, button radius 12) so every page shares one palette. Values the design system doesn't specify (sizes, spacing, layout) come from the mockup. If you want the coral instead, that is a token change and I'd ask first.

### Structure

- **Route group** `app/(site)/` for learner-facing pages. `layout.tsx` renders the hatched gutters, the framed column and `SiteHeader`. The home page moves to `app/(site)/page.tsx`. `/design-system` stays outside the group and is unchanged.
- **Static page.** Everything is a Server Component except one small client component for the `⌘ K` shortcut. The page prerenders statically under `cacheComponents`.

### Data

Sanity isn't set up yet. Course data lives in **`lib/courses.ts`** as typed placeholder data behind an async `getCourses()`, shaped after the course model in AGENTS.md §8. When Sanity lands, only that function's body changes, to a GROQ fetch.

```ts
type CourseSummary = {
  slug: string; title: string; summary: string;
  icon: { src: string; alt: string };      // later: Sanity image URL
  level: "Beginner" | "Intermediate" | "Advanced";
  durationMinutes: number;                  // rendered as "18h 24m"
  moduleCount: number;                      // later: count(modules)
};
```

The three courses come straight from the mockup: Next.js for Production (Intermediate, 18h 24m, 12 modules), Docker Essentials (Beginner, 10h 12m, 8 modules) and TypeScript Deep Dive (Intermediate, 14h 36m, 10 modules). The home page renders all of them. `formatDuration(minutes)` lives in the same file.

**Course icons** are SVGs in `public/courses/`, rendered with `next/image`. SVG is unoptimized automatically.
- `nextjs.svg`: a black rounded tile with a white "N", authored by hand.
- `typescript.svg`: a blue (`#3178C6`) rounded tile with "TS", built from the Simple Icons (CC0) TypeScript path.
- `docker.svg`: the Simple Icons (CC0) Docker whale in Docker blue (`#2496ED`).

I'll download the two Simple Icons files from the jsDelivr CDN and read them before saving, so the files hold only paths and no scripts. The mockup's Docker whale is multi-color; this one is single-color.

### Components

| File | Change |
|---|---|
| `components/site-header.tsx` (new) | `SiteHeader({ active?: "courses" \| "my-learning" })`. Contains `Logo size="md" href="/"`, a `<nav aria-label="Main">` with `NavLink`s to `/courses` and `/my-learning`, a bell button (`aria-label="Notifications"`, presentational per §7), and an avatar placeholder: a 50 px circle with `UserIcon`, not interactive. The real avatar comes with Clerk. Below `sm` the nav wraps to a second row. |
| `components/cards/course-tile.tsx` (new) | `CourseTile({ href, title, summary, icon, level, duration, moduleCount })`: the large vertical home/catalog card. It is a whole-card `Link` with a hover shadow and a focus ring. It is separate from the compact DS `CourseCard`. |
| `components/ui/logo.tsx` | Add size `md` (mark about 31 px, wordmark about 24 px). |
| `components/ui/nav-link.tsx` | Add `size?: "sm" \| "md"` (`text-body` / `text-body-lg`). The default `sm` keeps current usage unchanged. |
| `components/ui/button.tsx` | Add size `xl` (h-15, px-6, 16 to 18 px text) for the hero CTA. |
| `components/ui/input.tsx` | Add `size?: "sm" \| "lg"` to `Kbd` (`lg` is 64 × 44, about 15 px). The default keeps current usage unchanged. |
| `components/ui/icons.tsx` | Add `ArrowRightIcon`, `StarIcon`, `FileIcon` (a page with a folded corner and no lines) and `SignalIcon` (4 thin rising bars, the level glyph in the card meta). Same 24-grid, 2 px stroke and round-cap spec. |
| `app/(site)/_components/hero-search.tsx` (new, client) | `next/form` with `action="/search"` and an `<input type="search" name="q" required aria-label="Search your learning">`. `⌘K` / `Ctrl+K` focuses it. The `⌘ K` key is hidden below `sm`, where there's no keyboard. |
| `app/(site)/_components/footer-bars.tsx` (new) | The decorative bars, `aria-hidden`. Each bar is a positioned div (left and width in % of the frame, height in px) with a vertical gradient of `primary-500` at up to about 55% opacity. |
| `app/(site)/layout.tsx` (new), `app/(site)/page.tsx` (moved from `app/page.tsx`) | The shell, and the page: hero, All Courses and the closing strip. `metadata.description` is set for `/`. |
| `app/globals.css` | Only if needed: a `bg-hatch` utility for the gutter pattern, built from `--color-line`. |

### Responsive (no mobile reference)

- Frame: up to 966 px wide. Below that it is full width and the gutters disappear.
- Header: below `sm` it splits into two rows, with logo, bell and avatar on the first and the nav on the second.
- Hero: the headline steps down from 64 to about 52 and then 40 px, and the forced line break applies only at `sm` and up. The subtitle drops to about 17 px. The search box is about 64 px tall on mobile, without the key hint.
- Course grid: 1 column on mobile, 2 at `sm`, 3 at `lg` (1024 px).
- Closing strip: the hairlines shrink and the text may wrap. The bars keep their proportions.

## Assumptions

- `/courses`, `/courses/[slug]`, `/my-learning` and `/search?q=` are the routes those future pages will use. Until they exist, those links 404.
- The headline, subtitle, eyebrow and closing-strip copy is static UI copy, not CMS content.

## Requirements

- Desktop at 1024 px matches the mockup, apart from the deliberate deviations in Decisions. Wider viewports keep the same 966 px frame with wider hatched gutters.
- No horizontal page scroll from 375 px up.
- No new npm dependencies. The only client JS is the `⌘ K` / search form component.
- Accessible markup: one `<h1>`, `<h2>` "All Courses", `<h3>` card titles. Real links and buttons, visible focus rings, `aria-label` on the icon-only bell and the search input. Decorative SVGs and bars `aria-hidden`. Course icon `alt` = "<Course> icon".
- `/design-system` still renders exactly as before. All new component props are additive with unchanged defaults.

## Security considerations

UI only: no env vars, tokens, network calls at runtime, or user data. The search form only builds a GET URL (`/search?q=`) and nothing is executed from it. The course SVGs are static files I've read, contain no scripts, and are served unoptimized from `public/`, with no `dangerouslyAllowSVG`. The CDN downloads happen once, at build time, into the repo, not at runtime.

## Acceptance criteria

1. `/` renders the shell, hero, search, All Courses grid, closing strip and bars. A screenshot at 1024 px lines up with the mockup within a few px for each element in the measurement table.
2. Pressing `⌘K` or `Ctrl+K` focuses the search box. Typing a query and pressing Enter goes to `/search?q=<query>`. An empty submit is blocked.
3. Course cards, "Explore Courses", "View all courses" and the nav point at the routes listed in Assumptions.
4. Course data comes only from `getCourses()` in `lib/courses.ts`.
5. `/design-system` is visually unchanged.
6. Type check, lint and production build pass, and `/` is prerendered static.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build` (routes moved, new layout)
- Dev server, then headless Chrome screenshots of `/` at 1024, 1440 and 375 px. Run the pixel-comparison script against the mockup at 1024 px. Check horizontal overflow at 375, 640, 768 and 1024 px. Take a quick screenshot of `/design-system` to confirm it hasn't changed.

## Manual test steps

1. `npm run dev`, then open http://localhost:3000/.
2. Set the window to about 1024 px wide and compare with `design/vertex-home.png` side by side.
3. Press `⌘K` (or `Ctrl+K`): the search box gets focus and an orange border. Type "server components" and press Enter: the URL becomes `/search?q=server+components` (a 404 for now).
4. Hover a course card (the shadow lifts) and hover "Explore Courses" (it darkens). Tab through the page: every link and button shows an orange focus ring.
5. Widen to about 1440 px: the frame stays 966 px and the hatched gutters grow.
6. Narrow to about 375 px: the header goes to two rows, the headline shrinks, the cards stack, and nothing scrolls sideways.
7. Open http://localhost:3000/design-system: it is unchanged.

## Implementation notes (added after building)

Checked by screenshotting `/` in headless Chrome at 1024 px and running the mockup's pixel script on it. Every hairline and element top (header, pill, headline, subtitle, CTA, search, divider, section heading, cards, card title, copy and divider, card bottom, closing strip) is within 0 to 3 px of the mockup. Single-line text widths are within about 2%, except where noted below. At 1024 px the page is 1536 px tall, the same as the mockup.

**Sizes after calibration.** The mockup's sans is narrower and taller than Inter, so I sized wrapped text by width, to keep the mockup's line breaks:

- Header: nav 15 px, nav gap 40, logo to nav 57. Logo `md` is a 31 px mark with a 24 px wordmark and an 8 px gap.
- Hero: eyebrow 12 px, headline Playfair **57 / 74 medium**, subtitle 19.5 / 33 at `max-w-[456px]`, placeholder 19.5 px.
- Courses: "All Courses" 25 px. Card title Playfair 21 px, card copy 14 / 24, meta 10 px with 6 px icon gaps.
- Closing strip: 16.5 px.

**Headline weight.** At the width-matched size, semibold strokes are about 10% heavier than the mockup's and medium about 7% lighter. Medium matches the line widths almost exactly (530 / 412 vs 535 / 408 px), so it stays medium.

**Responsive refinements:**
- Course grid is 1 column below `md` (768) rather than `sm`. At 640 px two columns left 222 px per card and the meta row wrapped.
- The mobile search text is 16 px, which fits the placeholder at 375 px and avoids iOS zoom on focus.

**Deviations from the mockup:**
- Token orange (`#F97316`) instead of the mockup's coral, for the CTA, logo, links, star and bars (see Decisions).
- The CTA radius is 12 px per the design-system spec; the mockup draws about 8 px.
- The avatar is a placeholder until Clerk is added.
- The Docker icon is the single-color Simple Icons whale.
- Subtitle and card copy use `neutral-500`, while the mockup's gray is slightly darker and warmer (about `#55595F`), between `neutral-500` and `neutral-700`.

**Verified behavior.** Through the DevTools protocol:
- `⌘K` and `Ctrl+K` focus the search box.
- An empty Enter stays on `/`.
- "server components" + Enter goes to `/search?q=server+components`.
- Links go to `/courses`, `/my-learning` and `/courses/<slug>`.
- Headings are h1 → h2 → h3×3, and all three course images load with alt text.

**`/design-system` unchanged.** The committed version ran from a temporary git worktree and was pixel-diffed against the current one at 1536 and 375 px: identical.

**Check results:**
- `tsc --noEmit` exit 0. It first failed on stale `.next/types` that still referenced the deleted `app/page.tsx`; `next typegen` fixed it.
- `eslint` exit 0.
- `next build` exit 0: `/` and `/design-system` are prerendered static.
- No horizontal overflow at 375, 414, 640, 700, 768, 900, 1024, 1280, 1440 or 1920 px.
