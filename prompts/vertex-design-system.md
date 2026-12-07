# Implementation prompt: Vertex Design System

## Goal

Turn `design/vertex-designsystem.png` into code:

1. **Design tokens** (color, type, spacing, radius, shadow) in Tailwind v4 `@theme`, so every later page uses the same vocabulary.
2. **Fonts**: Playfair Display (display) and Inter (UI/body) via `next/font/google`.
3. **Reusable UI components** for everything the sheet specifies (logo, icons, buttons, inputs, badges, status indicators, progress bar, cards, navigation, breadcrumbs, pagination). Later pages (home, catalog, course, lesson, search) will be built from these.
4. **A `/design-system` route** that reproduces the sheet exactly at desktop width and stacks sensibly down to mobile. It is the visual reference and regression check for the tokens and components.

Out of scope: real pages (home, course, lesson, search), Sanity, Clerk, PostHog, dark mode (there is no dark reference), and the "two workspaces" split (see Assumptions).

## Skills and docs read

- `AGENTS.md` (sections 2, 3, 6, 13, 14). None of the listed project skills (Sanity, Context MCP, Clerk) apply to a pure UI task.
- `node_modules/next/dist/docs/app/getting-started/fonts.md`, `css.md`, `project-structure.md` (private `_folders`), `app/api-reference/components/font.md` (`variable` option, Tailwind integration).
- `node_modules/tailwindcss/theme.css` and `dist/lib.js`: confirmed v4.3 supports `--text-*--line-height` / `--letter-spacing` / `--font-weight` sub-properties, and that `--radius-*: initial` / `--shadow-*: initial` / `--color-*: initial` cleanly reset a namespace.

## Code inspected

- Fresh `create-next-app` on **Next 16.5.0 / React 19.3 / Tailwind 4.3.3** (Turbopack loader `@tailwindcss/turbopack`), `cacheComponents: true`, `partialPrefetching: true`.
- `app/layout.tsx` uses Geist fonts and `LayoutProps<"/">`; `app/globals.css` has the scaffold `:root` vars and a `prefers-color-scheme: dark` block; `app/page.tsx` is the scaffold home.
- No existing components, no `clsx` / `tailwind-merge` / icon library installed.

## How the sheet was measured

The PNG is 1024 px wide, a 1/1.5 downscale of a **1536 px canvas**. Calibration: the input box measures 29 px → 44 px, matching the written "Height: 44px" spec; the pagination cell (21 → 32 px) and course icon tile (27 → 40 px) also land on round values. All layout dimensions below are measured × 1.5. Colors not written on the sheet were pixel-sampled.

## Decisions

### Tokens (`app/globals.css`)

**Colors.** Reset Tailwind's default palette (`--color-*: initial`) so only system colors exist. This matters because the sheet's "Neutral" (slate values) would otherwise mix with Tailwind's own `neutral` grays.

| Token | Value | Source |
|---|---|---|
| `primary-100 / 200 / 300 / 400 / 500` | `#FFEEE5 #FED7AA #FDBA74 #FB923C #F97316` | sheet (100 as written, `#FFEEE5`) |
| `primary-600` | `#EA580C` | **not on sheet**: the button Hover state is visibly darker (sampled ≈ `#DC490A`) |
| `neutral-50 / 100 / 200 / 300 / 500 / 700 / 900` | `#FAFAFC #F1F5F9 #E2E8F0 #CBD5E1 #64748B #334155 #0F172A` | sheet |
| `white` | `#FFFFFF` | sheet |
| `canvas` | `#FCF8F7` | sampled page background (warm off-white) |
| `line` | `#EDE6E2` | sampled warm hairline on cards/panels (corrected for downscale blending); progress track uses `line/70` |
| `success` | `#16A34A` | sampled "Completed" check |
| `indigo-100 / indigo-600` | `#F1EEF8 / #4A4DB0` | sampled LESSON badge |

**Typography.** `font-sans` = Inter, `font-display` = Playfair Display. Semantic sizes bundle size, line height and weight exactly as the Type Scale table says:

| Class | Size / LH | Weight |
|---|---|---|
| `text-display-1` | 48 / 56 | 700 (use with `font-display`) |
| `text-display-2` | 36 / 44 | 700 (use with `font-display`) |
| `text-heading-1` | 28 / 36 | 600 |
| `text-heading-2` | 22 / 30 | 600 |
| `text-heading-3` | 18 / 26 | 500 |
| `text-body-lg` | 16 / 24 | 400 |
| `text-body` | 14 / 20 | 400 |
| `text-small` | 12 / 16 | 400 |

Tailwind's default `text-xs…9xl` stay (resetting `--text-*` would also wipe `--text-shadow-*`), but components use the semantic names.

**Spacing.** The 4 px base is already Tailwind's `--spacing: 0.25rem`; the sheet's 4…64 scale is `1, 2, 3, 4, 6, 8, 10, 12, 16`. No change needed.

**Radius.** Reset and redefine: `xs 4px, sm 8px, md 12px, lg 16px, xl 24px` (+ built-in `rounded-full`). Note this **changes the meaning** of `rounded-sm/md/lg/xl` versus Tailwind defaults.

**Shadows.** Reset and redefine exactly: `sm 0 1px 2px 0`, `md 0 4px 12px -2px`, `lg 0 12px 24px -4px`, `xl 0 20px 40px -8px`, in `rgba(15,23,42, .05/.08/.10/.12)`.

**Base styles.** `body` = `bg-canvas text-neutral-900 font-sans antialiased`. Remove the scaffold `:root` vars and the dark-mode block.

### Fonts (`app/layout.tsx`)

`Inter` and `Playfair_Display` from `next/font/google` (variable fonts, `subsets: ['latin']`, `display: 'swap'`, CSS variables `--font-inter` / `--font-playfair`), wired into `@theme inline`. Remove Geist. Metadata becomes `Vertex`.

**Display weight: follows the table (Bold 700).** I measured the hero "Design System" stem width: it is consistent with Playfair at ~700, so the image and the table agree.

### Components

No new dependencies. A tiny `cn()` joins class names (no `tailwind-merge`), so components expose variant/size props instead of relying on class overrides. All components are Server Components (no hooks, no `"use client"`), so they work in any page.

| File | Exports and API |
|---|---|
| `lib/cn.ts` | `cn(...classes)` |
| `components/ui/logo.tsx` | `Logo({ size: 'sm' \| 'lg', href? })`. Mark traced from the sheet as a single SVG polygon (inverted triangle, triangular cut-out, diagonal notch) in `primary-500`, wordmark Inter semibold |
| `components/ui/icons.tsx` | Hand-authored 24×24 icons, 2 px stroke, round caps/joins, each with `variant: 'outline' \| 'filled'`: `Bell, Search, PlayCircle, FileText, Bookmark, BarChart, Clock, User, ChevronRight`, plus the icons the other components need (`ChevronLeft, ChevronDown, ExternalLink, Folder, Lock, CheckCircle, Eye, LayoutGrid, Target, Accessibility`). `aria-hidden` by default |
| `components/ui/button.tsx` | `Button({ variant: 'primary' \| 'secondary' \| 'tertiary' \| 'text', size: 'md' \| 'lg', href?, trailingIcon?, disabled? })`. Renders `next/link` when `href` is given (disabled link → `aria-disabled`, no href). Spec: `lg` (default) h-44 / px-16 / 16px, `md` h-40 / px-12 / 14px, radius 12, Inter Medium. States per the sheet: primary 500 → hover 600 → disabled `primary-100` bg + `primary-300` text; secondary white + orange border; tertiary white + `neutral-200` border + dark text; text = orange link-style. Focus-visible ring `primary-400` |
| `components/ui/input.tsx` | `Input({ leadingIcon?, trailing? , ...input props })`, `SearchInput` (search icon + `⌘ K` hint), `Kbd`. Spec: h-44, radius 12, border `neutral-200`, px-16, focus border `primary-400` (`#FB923C`) |
| `components/ui/select.tsx` | `Select` = native `<select>` (accessible, no JS) with the same field styles and a chevron |
| `components/ui/badge.tsx` | `Badge({ variant: 'video' \| 'lesson' \| 'popular', children? })`: uppercase 12 px semibold; video/popular orange-on-`primary-100`, lesson `indigo-600` on `indigo-100` |
| `components/ui/status.tsx` | `StatusIndicator({ status: 'in-progress' \| 'completed' \| 'now-playing' \| 'locked', label? })` |
| `components/ui/progress-bar.tsx` | `ProgressBar({ value, showLabel? })`: 8 px track (`line`), `primary-500` fill, "35% complete" label, `role="progressbar"` + aria values |
| `components/ui/card.tsx` | `Card`: white, 1 px `line` border, `rounded-md` (12 px), padding 16 |
| `components/ui/nav-link.tsx` | `NavLink({ href, active? })`: active = `primary-500`, else `neutral-900` (active is a prop; the real header will compute it from the pathname later) |
| `components/ui/breadcrumbs.tsx` | `Breadcrumbs({ items: { label, href? }[] })`: `<nav aria-label="Breadcrumb">`, chevron separators, last item `aria-current="page"` |
| `components/ui/pagination.tsx` | `Pagination({ page, totalPages, hrefFor })`: prev/next chevrons (inert at the bounds), ellipsis windowing (page 1 of 8 → `1 2 3 … 8`), current page orange-bordered `rounded-sm` 32×32 |
| `components/cards/course-card.tsx` | `CourseCard({ title, description, icon, level, duration, modules, href? })` (compact horizontal card from the sheet) |
| `components/cards/lesson-card.tsx` | `LessonCard({ kind: 'video' \| 'lesson', title, description, href, lessonLabel?, duration?, startLabel?, moduleLabel? })`: video kind shows "Lesson 5.1 · 12:45" and "Watch from 12:45"; lesson kind shows "Module 5" and "View lesson" |
| `components/cards/resource-card.tsx` | `ResourceCard({ title, description, fileType, size, href })` |

Cards take plain props, not Sanity types, so they stay presentational; pages map data onto them later.

### Showcase route (`app/design-system/`)

- `page.tsx` (static Server Component) + `_components/` for showcase-only pieces (panel, section header, swatch, type-scale table, spacing/radius/shadow specimens). Every specimen renders the **real** tokens and components, so the page doubles as a visual test.
- Layout reproduces the sheet: max width 1536, 20 px outer padding, 12 px gaps, panels `bg-white/50` + `line` border + `rounded-lg` + 32 px padding. Desktop row proportions from the sheet: `309:690`, `417:574`, `524:467`, `307:442:234`, `307:330:347`, full-width Cards, full-width Navigation + Principles.
- Responsive: rows stack to one column below `lg`; swatches, cards and principles wrap into 2 then 1 columns; the type-scale table scrolls horizontally on small screens.
- Copy is exactly the sheet's, except the typo **"Fileed Style" → "Filled Style"**.
- One-off showcase sizes that are not in the type scale (hero title ≈ 54 px, "Ag" specimens 72 px, tracked section labels 13 px) use arbitrary values inside the showcase only.

## Assumptions

- **Workspace layout:** AGENTS.md describes separate Studio and web workspaces, but the repo is currently one Next app at the root. I'll build in place (`app/`, `components/`, `lib/`). When the Studio workspace is added, these move under `web/` unchanged.
- **`/` stays the scaffold page** (out of scope). Removing the default palette means its `zinc-*` classes stop generating, so it will look unstyled until the home page is built.
- The DS "Course Card" is the compact horizontal card on the sheet; the home page's larger vertical course card is a separate later component.

## Requirements

- Tokens, fonts, and components exactly as above; no new npm dependencies.
- Server Components only; no client JS added for this feature.
- Accessible markup: real `<button>` / `<a>` / `<select>` / `<input>` elements, visible focus states, `aria-current`, `aria-label` on icon-only controls, progressbar semantics, decorative icons `aria-hidden`.
- Desktop (≥1280 px) matches the sheet; no horizontal page scroll at 375 px.

## Security considerations

UI only: no secrets, env vars, network calls, or user input handling. Fonts are self-hosted by `next/font` at build time (no runtime Google requests). Nothing crosses the server/client boundary.

## Acceptance criteria

1. `/design-system` renders all 14 sections of the sheet with matching layout, copy, colors, type, and states.
2. Tokens are usable as utilities: `bg-primary-500`, `text-neutral-700`, `border-line`, `bg-canvas`, `text-display-1`, `font-display`, `rounded-md` (= 12 px), `shadow-lg` (sheet values).
3. Button, input, select, badge, status, progress, card, nav, breadcrumb and pagination components are importable from `components/ui` / `components/cards` and are what the showcase renders.
4. Type check, lint and production build pass.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build` (layout, fonts and a new route changed)
- Dev server + headless Chrome screenshot of `/design-system` at 1536 px and 375 px, compared side by side with the PNG.

## Manual test steps

1. `npm run dev`, open http://localhost:3000/design-system.
2. At a wide window (≥1440 px) compare against `design/vertex-designsystem.png` section by section.
3. Hover the Primary / Secondary / Tertiary / Text buttons in the Default row: they should shift to the Hover row's look. Tab through the page: buttons, inputs, nav links, breadcrumbs and pagination show an orange focus ring or border.
4. Click into the search input and the select: border turns `#FB923C`.
5. Narrow the window to ~375 px: sections stack, nothing overflows horizontally (the type-scale table scrolls within its panel).

## Implementation notes (added after building)

Verified by screenshotting `/design-system` in headless Chrome at 1536 px and comparing it with the PNG section by section: panel row heights match within 1–5 px, and matching strings match in width within ~5%.

**Refinements found during visual comparison** (all within the approved scope):

- The sheet's component text runs between the type-scale steps, so components use measured sizes where they differ: card titles 15 px medium, card description/meta/CTA 13 px, status and progress labels 13 px, badges inside cards use a smaller `Badge size="sm"` (20 px tall). The `text-display-*` / `text-heading-*` / `text-body*` / `text-small` tokens are unchanged.
- Card padding is `px-4 pt-3.5 pb-3`, and the Cards row uses the sheet's `325:355:325:295` column ratio.
- Spacing squares are drawn at the sheet's (non-linear) sizes, 9→58 px, labelled with the real 4→64 values.
- Playfair uses lining figures (`--font-display--font-feature-settings: "lnum"`), as the sheet does ("Display 1", not old-style figures).
- Below 1536 px (2xl), a few showcase offsets tighten fluidly (intro padding, swatch gaps, nav/breadcrumb indents) so 1440 px keeps the same one-line layout; at ≥1536 px the sheet values apply.
- Course-card meta is spread `justify-between` (capped at 304 px) so it fits narrower cards without wrapping.

**Deviations from the sheet:**

- **Display weight.** On direct comparison the sheet renders Playfair a little lighter than 700 (stem 5 px vs 6 px at the same scale, closer to 600). The approved plan and the sheet's table say Bold, so the tokens stay 700; changing `--text-display-1/2--font-weight` to 600 matches the image instead.
- **Pagination.** The Previous arrow is dimmed (`neutral-300`) and inert on page 1; the sheet draws it at full strength.
- **Progress bar.** It fills to the value (35%); the sheet's bar is drawn at ~52% next to a "35% complete" label.
- **"Fileed Style"** typo rendered as "Filled Style".

**Config change outside the plan:** the untracked agent-skill folders contain Sanity reference `.ts` files and their own `tsconfig.json`. `tsc` (and therefore `next build`) failed on them, and ESLint could not parse any file ("multiple candidate TSConfigRootDirs"). Added `agent` to `tsconfig.json` `exclude` and `agent/**`, `.agents/**`, `.claude/**` to the ESLint ignores. This was broken before this change.

**Check results:** `tsc --noEmit` exit 0, `eslint` exit 0, `next build` exit 0 (`/design-system` prerendered static). Horizontal overflow measured through Chrome DevTools at 375, 640, 768, 1024, 1280, 1440 and 1536 px: none at page level; below 768 px the type-scale table and button matrix scroll inside their panels.
