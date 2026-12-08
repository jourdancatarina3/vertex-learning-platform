# Implementation prompt: Clerk authentication setup

## Goal

Add Clerk authentication to Vertex using the Clerk application already chosen in the Clerk Dashboard (`app_3N8liWCJC2d5Fsf8tiTlQFSgvQW`), following Clerk's setup checklist:

1. Add Clerk's agent skills and MCP server for the coding agents on this machine, through the Clerk plugin where possible, if they aren't installed yet.
2. Set up Clerk in this project (`@clerk/nextjs`, `proxy.ts`, `ClerkProvider`, development keys).
3. Start the app with Clerk installed, with the header avatar wired to sign-in and the signed-in user menu.

Browsing stays public. No route is protected yet. Each feature that needs auth (My Learning, progress writes) calls `auth.protect()` in its own page or route when it is built.

Out of scope: progress records, My Learning, protected routes, a Clerk theme, Organizations, production keys, and custom sign-in or sign-up pages.

## Skills and docs read

- `AGENTS.md` §2, §3, §5, §6, §7 (Clerk decisions), §12 (Clerk secret key is server only; private routes go through middleware; committed `.env.example`), §13.
- `clerk-setup` (`.claude/skills/clerk-setup/SKILL.md`): checklist, plugin install, using an existing Dashboard app with `init --app`, Suspense rules under `cacheComponents`, `proxy.ts` on Next 16+, `ClerkProvider` inside `<body>`, and `doctor`.
- `clerk-nextjs-patterns` (`SKILL.md`, `references/middleware-strategies.md`, `references/caching-auth.md`, `templates/nextjs-basic-auth`):
  - Keep `clerkMiddleware()` bare and protect each resource with `await auth.protect()`. `createRouteMatcher` is deprecated in `@clerk/nextjs` 7, so don't add it.
  - In a layout header, put one `<Suspense>` inside `<header>` around both `<Show>` blocks.
  - Keep `ClerkProvider` outside the boundary so the shell still prerenders.
  - Never call `auth()` inside `'use cache'`.
- `clerk-cli` (`SKILL.md`, `references/commands.md`): `init` flags, and `--app` linking an existing app (needs `clerk auth login`). `--dry-run` covers native platforms only, so the Next.js edits `init` makes are reviewed after it runs.
- `node_modules/next/dist/docs/app/getting-started/proxy.md`: Middleware is now **Proxy** (`proxy.ts` at the project root, one per project).

## Code inspected

- A single Next app at the repo root: **Next 16.5.0, React 19.3.1, Tailwind 4.3**, npm (`package-lock.json`), Node 24.6. `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`.
- **No existing auth.** There are no auth dependencies, no `proxy.ts`/`middleware.ts`, no auth routes, sessions or user records. No `.env*` files exist, and no `.clerk/` folder.
- `app/layout.tsx`: root `<html>`/`<body>` with the Inter and Playfair fonts, and no providers.
- `app/(site)/layout.tsx` renders `SiteHeader` (a Server Component) inside the framed column.
- `components/site-header.tsx`: the avatar is a non-interactive placeholder (`size-10 sm:size-12.5` circle, `border-line`, `bg-neutral-100`, `UserIcon` 22 px). The comment says it waits for Clerk.
- `.gitignore` ignores `.env*`, which would also ignore the `.env.example` that AGENTS.md requires.
- Clerk's agent skills are already vendored in `.claude/skills/` and `.agents/skills/` (see `skills-lock.json`). **No Claude Code plugins and no MCP servers are installed**, so the Clerk MCP server is missing.
- The Clerk CLI is **not signed in** (`clerk whoami` → `auth_required`).

## Decisions

### Plugin and MCP

Claude has no plugin or connector-card tool here, so I'll use Clerk's fallback: `npx -y plugins add clerk/skills --yes`. It installs the Clerk plugin (skills and the `https://mcp.clerk.com/mcp` server) into every coding agent it detects on this machine. Claude Code needs a reload, then `/mcp` → **Authenticate** for the Clerk server. Setup continues with the CLI in the meantime. I'll check `git status` afterwards to confirm the command touched nothing in this repo.

### Which Clerk application

The Dashboard already selected `app_3N8liWCJC2d5Fsf8tiTlQFSgvQW`. I won't list apps, pick another, or create an accountless app.

**You run** `npx -y clerk@latest auth login` in your own terminal, because it opens a browser and I can't finish OAuth here. Then I run:

```bash
npx -y clerk@latest init --app app_3N8liWCJC2d5Fsf8tiTlQFSgvQW
```

with no `--framework`, `--pm` or `--no-skills`. `init` detects Next and npm, installs `@clerk/nextjs` (Core 3 / v7), links the repo to the app, and writes the development keys to the env file it picks (likely `.env.local`, which is already gitignored). I won't open or print any env file.

### What `init` writes, and how I adapt it

`init` can't preview Next.js edits, so I review its diff and bring it in line with this list. I keep what's correct and move or trim the rest:

| File | Final state |
|---|---|
| `proxy.ts` (new) | Bare `export default clerkMiddleware()`, with Clerk's standard `config.matcher` (all non-static paths plus `/(api\|trpc)(.*)`). No route matching or protection here. |
| `app/layout.tsx` | `<ClerkProvider>` placed **inside `<body>`**, wrapping `{children}`. Fonts, classes and metadata stay the same. If `init` adds its own `<header>` or auth buttons here, I remove them; the controls belong in `SiteHeader`. |
| `components/site-header.tsx` | The avatar slot becomes the auth control (see below). Nothing else in the header changes. |
| `package.json` / `package-lock.json` | `@clerk/nextjs` added by `init`. |
| `.env.example` (new, committed) | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=` and `CLERK_SECRET_KEY=` with empty values, plus a comment that the secret is server only. |
| `.gitignore` | Add `!.env.example`, so the canonical list can be committed, and `.clerk/`, so claim and keyless files are never committed. |
| `AGENTS.md` | If `next dev` rewrites its managed blocks, commit that as AGENTS.md instructs. |

If `init` creates sign-in or sign-up catch-all pages, I keep them only if they work under `cacheComponents` (wrapped in `<Suspense>`). Otherwise I remove them in favor of the modal below, because there is no design for those pages.

### Header auth control (signed-out state isn't in the design)

The mockup shows only the 50 px avatar circle. AGENTS.md says not to restyle beyond the reference, so the slot keeps exactly that look:

```tsx
<Suspense fallback={<AvatarPlaceholder />}>          // same circle, server-rendered in the static shell
  <Show when="signed-out">
    <SignInButton mode="modal">
      <button type="button" aria-label="Sign in" className="…same circle… + hover + focus ring">
        <UserIcon size={22} strokeWidth={1.75} />
      </button>
    </SignInButton>
  </Show>
  <Show when="signed-in">
    <UserButton appearance={{ elements: { avatarBox: "size-10 sm:size-12.5" } }} />
  </Show>
</Suspense>
```

- **Signed out:** the placeholder avatar becomes a button that opens Clerk's sign-in modal. Sign-up is reached from the modal's "Sign up" link, and there are no new visible buttons. If you'd rather have visible **Sign in / Sign up** buttons, say so and I'll add them; that departs from the mockup.
- **Signed in:** Clerk's `UserButton` (avatar photo, then a menu with Manage account and Sign out), sized to the same 40 / 50 px circle.
- **Suspense:** the fallback is the identical placeholder circle, so there's no layout shift. `ClerkProvider` and the rest of the header stay outside the boundary. One consequence is that `/` changes from fully static (`○`) to **partial prerender** (`◐`): static shell, with the avatar streamed per request. This is the expected cost of server-reading auth in the header.
- Clerk's modal and menu keep Clerk's default look (no `appearance` theme), because the design doesn't cover them.

### Route protection

None for now. `clerkMiddleware()` stays bare, per Clerk's current guidance. Future private pages call `await auth.protect()` and get a `loading.tsx`. Private Route Handlers and Server Functions check `auth()` themselves. Per-user state keys off `userId`.

## Assumptions

- You can sign in to the Clerk account that owns `app_3N8liWCJC2d5Fsf8tiTlQFSgvQW`.
- Development keys are enough. Production keys and domain setup come later.
- Sign-up and sign-in methods (email, social and so on) stay at the app's current Dashboard settings until you choose otherwise.

## Requirements

- `@clerk/nextjs` is current (Core 3), `ClerkProvider` is inside `<body>`, and the middleware file is `proxy.ts`.
- Every server read of auth (`<Show>` in a Server Component) sits inside `<Suspense>`, and `next build` passes with `cacheComponents: true`.
- `CLERK_SECRET_KEY` appears in no client module and nowhere in `.next/static`. Only `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` reaches the browser.
- Desktop header pixels are unchanged when signed out. The avatar is now focusable, with a focus ring and `aria-label="Sign in"`.
- `/design-system` is unchanged.

## Security considerations

- The secret key lives only in the gitignored env file `init` writes. `.env.example` holds empty placeholders. I never read, print or commit env files, `.clerk/keyless.json`, or claim files.
- The publishable key is public by design. The secret key is used only by Clerk's server code (`proxy.ts`, `@clerk/nextjs/server`).
- No protection is added in client code. Gating happens on the server, per resource.
- I check that the built client bundles don't contain `sk_test_` / `sk_live_`. The check only counts matches; nothing prints.
- The plugin install changes user-level agent config on this machine, not the repo. The Clerk CLI collects anonymous usage telemetry (command names, app IDs). `clerk telemetry disable` turns it off if you want.

## Acceptance criteria

1. `npx -y clerk@latest doctor` reports no errors.
2. `npm run dev`, then `/`: the header looks identical when signed out. Clicking the avatar opens Clerk's sign-in modal. After you sign up or sign in, the avatar shows your Clerk avatar, and its menu offers Manage account and Sign out. Signing out returns the placeholder.
3. Reloading `/` while signed in shows the user avatar on the first paint after streaming, with no layout jump.
4. Type check, lint and production build pass. `/` builds as partial prerender, and `/design-system` stays static.
5. `.env.example` is committed. No env file, key or `.clerk/` file is committed.

## Checks to run

- `npx -y clerk@latest doctor`
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`, then confirm no `sk_` string in `.next/static` (count only).
- Dev server: `curl` `/` and `/design-system` for 200, and confirm the HTML contains the placeholder avatar and `aria-label="Sign in"` after streaming. Take headless Chrome screenshots of `/` at 1024 and 375 px and compare the header against the pre-change screenshot.
- `git status` after the plugin install, to confirm no repo changes.

## Commits

On a new branch `feat/clerk-auth` cut from `feat/home-page`, as micro commits with no AI attribution:

1. `chore(env): add .env.example and gitignore rules for Clerk`
2. `feat(auth): install @clerk/nextjs and add proxy.ts`
3. `feat(auth): wrap app in ClerkProvider`
4. `feat(header): wire avatar to Clerk sign-in and user menu`
5. `docs: add Clerk setup prompt`

No push and no PR unless you ask.

## Manual test steps

1. In your terminal, from the repo: `npx -y clerk@latest auth login` (before I run `init`).
2. After the build: `npm run dev`, then open http://localhost:3000/.
3. Click the avatar circle at the top right. Clerk's sign-in modal opens.
4. Choose **Sign up**, create your first test user, and verify the email code.
5. The avatar becomes your Clerk avatar. Click it: Manage account and Sign out appear.
6. Reload: you're still signed in, and the header doesn't jump.
7. Sign out: the placeholder avatar comes back.
8. Narrow the window to about 375 px: the header still fits on two rows as before.
9. In Claude Code, reload and run `/mcp` → **clerk** → **Authenticate** to enable the Clerk MCP server.

## Implementation notes (added after building)

**Machine setup**
- `npx -y plugins add clerk/skills --yes` auto-detected only VS Code (agent plugins) and reported Claude Code "not found", because the extension's `claude` binary isn't on PATH. Rerunning with `--target claude-code` installed `clerk@clerk-skills` at user scope, with auto-updates. Neither run touched the repo.
- `clerk init --app app_3N8liWCJC2d5Fsf8tiTlQFSgvQW -y` linked the repo (via its git remote) and wrote dev keys to `.env.local`. It also added the three Clerk skills that were missing (`clerk-orgs`, `clerk-testing`, `clerk-webhooks`) under `~/.agents/skills`, symlinked into Claude Code. No `.clerk/` folder was created.

**What `init` wrote, kept as is**
- `@clerk/nextjs` ^7.12.3, plus `ClerkProvider` inside `<body>`.
- `proxy.ts`: bare `clerkMiddleware()` with Clerk's standard matcher.
- `app/sign-in/[[...sign-in]]` and `app/sign-up/[[...sign-up]]`: already wrapped in `<Suspense>`. Kept outside the `(site)` group, since there's no design for them. `init` set the sign-in and sign-up URLs; the rendered payload shows `signInUrl: /sign-in` and `signUpUrl: /sign-up`. So future `auth.protect()` redirects and the user menu use these pages, while the header avatar uses the modal.

**Additions beyond the file table**
- `ClerkProvider appearance={{ cssLayerName: "clerk" }}`, plus `@layer theme, base, clerk, components, utilities;` before `@import "tailwindcss"` in `globals.css`. Clerk's runtime styles are unlayered by default, and unlayered CSS beats Tailwind v4's layered utilities whatever the specificity. Without the layer, the `avatarBox` size classes on `UserButton` could be ignored. The look is unchanged; the modal still renders Clerk's default style.
- The signed-in `UserButton` sits in a fixed 40/50 px circle, so the slot keeps its size while Clerk's UI loads.
- `.gitignore` uses `!/.env.example`, anchored to the root. An unanchored `!.env.example` also un-ignored two `.env.example` files inside the vendored skill folders.

**Verified**
- Signed-out header pixel diff against the pre-change screenshot, at 1024 and 375 px: identical.
- Clicking the avatar in headless Chrome opens "Sign in to Vertex" with Google and email, and the `clerk` CSS layer is present. The modal's "Sign up" link switches to sign-up inside the modal.
- `/`, `/design-system`, `/sign-in` and `/sign-up` return 200. `x-clerk-auth-status: signed-out` confirms the proxy runs.
- No `sk_test_` or `sk_live_` value is in `.next/static`. One chunk mentions `process.env.CLERK_SECRET_KEY` by name, in Clerk's shared code; it is `undefined` in the browser.
- The signed-in state (`UserButton` size and menu) isn't automated, since that would mean creating a user in your app. It's covered by manual steps 4 to 6.

**Check results**
- `clerk doctor`: all ✓. Two warnings: production not configured, and zsh completion not installed.
- `tsc --noEmit` exit 0, and `eslint` exit 0.
- `next build` exit 0: `/` ◐ partial prerender, `/design-system` ○ static, `/sign-in` and `/sign-up` ◐, Proxy registered.
