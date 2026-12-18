# Implementation prompt: Intelligent Search

## Goal

Build Vertex's search, end to end:

1. A **Sanity Context MCP endpoint** (GROQ mode) over the production dataset. It has a content scope filter and query instructions kept in the repo.
2. A **server-side search API**, `POST /api/search`. It connects to the MCP, injects the initial context and the system prompt, lets an OpenAI model write GROQ through the MCP tools, **verifies every hit against Sanity on the server**, and streams the results back.
3. A **search results page**, `/search?q=…`. It shows ranked **video results** (a lesson's video at a matched second) and **lesson results**, a count ("Found 28 results across 8 courses"), a sort control (default: most relevant), and an empty state that links to the catalog.

The hero search on the home page already submits `GET /search?q=…`, so this page is its destination.

### Decisions you made (from the question panel)

- **No search mockup exists.** I build the page from the existing components and tokens (`SearchInput`, `Select`, `Badge`, `cardClassName`, `Button`, icons) in the 966 px site shell. Nothing new is designed, and it gets replaced once a mockup exists.
- **Search only, no ingestion.** Video results come from `video` documents. None exist yet, so until the ingestion task runs, search returns **lesson results only**, and no timestamp is ever invented. The video path is built and goes live as soon as video documents exist.
- **You enable Sanity Context** in Manage, under Organization → Labs. I then create the endpoint and the org token with the CLI. You add `OPENAI_API_KEY` to `.env.local`.

### Out of scope

- Ingestion: captions to chunks, chapters, and the script that writes `video` documents.
- Conversation Insights (`@sanity/context` telemetry and classification). I'll describe it as an optional later step.
- Embeddings and semantic search. Turning them on is a plan and billing decision (§12).
- Rate limiting beyond input caps (see "Needs your attention").

## Skills and docs read

- `AGENTS.md`, all sections. Most relevant: §5 boundaries, §7 decisions, §8 video document shape, §10 config, §11 search behaviour, §12 pitfalls, §13 checks.
- **`create-agent-with-sanity-context`**, plus `references/connecting-an-agent.md`:
  - Endpoints are created with `sanity context mcp create`, and need an **organization token** with `context=viewer` (project tokens are refused).
  - Fetch `/initial-context` and inline it. Drop the `initial_context` tool only when that fetch succeeded.
  - Use AI SDK **v7** majors: `ai@7`, `@ai-sdk/mcp@2`, and the v7-compatible provider `@ai-sdk/openai@4`.
  - Set `stopWhen: stepCountIs(n)`, or the agent stops after one tool call.
  - Close the MCP client when the request finishes.
- **`dial-your-context`**:
  - The Instructions hold pure deltas only.
  - The filter is a bare GROQ filter expression.
  - Every claim is verified with a query.
  - Changes are saved with `sanity context mcp update`.
- **`shape-your-agent`**:
  - Keep the system prompt short (200–400 words) and focused on behaviour.
  - Data guidance goes in the Instructions.
  - Every rule must have a real trigger.
- `node_modules/next/dist/docs/`:
  - `app/api-reference/file-conventions/route.md`: Route Handlers and the AI SDK streaming example.
  - `app/getting-started/route-handlers.md`: `POST` handlers are never cached, and `dynamic` exports aren't allowed under `cacheComponents`.
  - `messages/instant-shell-url-data.md`: read `searchParams` inside `<Suspense>`.
- `prompts/vertex-lesson.md`: the `?t=` contract on the lesson page.

## Code and config inspected

- **Web**:
  - Next 16.5 with `cacheComponents` and `partialPrefetching`, React 19.3, Tailwind 4.3.
  - No AI or Zod packages installed yet.
  - `proxy.ts` runs `clerkMiddleware()` with no protected routes, so browsing and search stay public.
- **Sanity**:
  - Project `o0smujda`, dataset `production` (private), org `o92pmcugd`.
  - Studio is `sanity@6.28` and already deployed (`SANITY_STUDIO_APP_ID` is set). The CLI is 8.39 and logged in.
  - `sanity context mcp list --organization o92pmcugd` fails with *"Dataset for id org:o92pmcugd not found"*, which means Context is not enabled for the org yet.
- **Schema**:
  - `course` has `modules[]` (embedded `module` with `lessons[]->`).
  - `lesson` has `title`, `slug`, `videoUrl`, `thumbnail`, `duration` (seconds), `keyPoints[]`, `notes` (Portable Text), `proTip` and `resources[]`.
  - `instructor` and `category` also exist.
  - There is **no `video` type**. The seed has 120 lessons, all YouTube, across 10 courses.
- **Reusable code**:
  - `lib/outline.ts`: `numberOutline` and `findLessonPosition` give "Lesson 5.1" in "Data Fetching and Caching".
  - `lib/format.ts`: `formatTimestamp` and `formatLength`.
  - `lib/sanity/live.ts`: `fetchPublished` (`"use cache"`, server only).
  - `lib/sanity/image.ts`: `urlFor`.
  - `lib/lessons.ts`: `firstSentence` (to be exported).
  - The lesson page already honours `?t=<seconds>`. It accepts a whole number from 0 up to less than the duration.
- **UI to reuse**:
  - `SearchInput` and `Kbd` (`components/ui/input.tsx`), `Select`, `Badge` (`video` and `lesson` variants), `cardClassName`, `Button` and icons (`PlayCircleIcon`, `ClockIcon`, `CheckCircleIcon`, `SearchIcon`).
  - `LessonCard` lacks the thumbnail, course icon and key points that §11 requires, so search gets its own result card, built from the same primitives. `LessonCard` stays unchanged.
- **Analytics**: `HeroSearch` already captures `search_submitted` with `query_length`.

## Decisions

### 1. Search config: the Context MCP endpoint (§10)

The current Context product keeps the **content scope filter and Instructions on the MCP endpoint**, set with the CLI, not in a dataset document. AGENTS.md §10 describes an older document and plugin model. Its intent (tune the agent without a code change, and keep the config editable without the Studio plugin) maps onto the endpoint fields. I don't install `@sanity/context` (§12).

- **Endpoint name: `vertex-search`.** The name is immutable, because it becomes part of the URL. Title: "Vertex Search".
- **Filter**: `_type in ["course", "lesson", "instructor", "category", "video"]`. Future progress records stay out of reach.
- **Source of truth in the repo**: `studio/context/vertex-search.instructions.md`.
- **New Studio script** `context:push` runs `sanity context mcp update vertex-search --organization $SANITY_ORGANIZATION_ID --instructions "$(cat context/vertex-search.instructions.md)" --groq-filter '<filter>'`.
  - Edits reach the agent within the 5-minute initial-context cache (decision 4). No code change or restart is needed.
- **Tuning shortcut**: the dial-your-context skill tunes on a draft endpoint to protect production. This endpoint is brand new and serves no users yet, so I tune `vertex-search` directly and show the evidence query for each instruction line in the report.

### 2. The `video` document type (schema only)

Search has to query video documents, and the MCP only knows **deployed** types. So I add the §8 shape now, without any ingestion.

- **`studio/schemaTypes/documents/video.ts`**, a document named `video`. It's read-only in Studio (`readOnly: true`), because the ingestion pipeline owns it. Fields:
  - `videoId`: a string, the provider id.
  - `url`: a url. It equals the lessons' `videoUrl` exactly; this is the join key.
  - `provider`: `youtube`, `vimeo` or `bunny`.
  - `chapters[]`: `{startSeconds: number, label: string}`.
  - `chunks[]`: `{startSeconds: number, text: string}`.
- **Document `_id`**: `video-<provider>-<id>`, with characters outside `[A-Za-z0-9_-]` replaced. This is documented in the type's description for the ingestion task.
- **Studio structure**: listed under a "Videos (generated)" item.
- **Afterwards**: `npm run typegen`, `npm run deploy-schema` and `npm run deploy` in `studio/`. Deploying the Studio is what lets the Context MCP serve the new type.

### 3. Environment (`.env.example` is the canonical list)

All of these are server only. None gets a `NEXT_PUBLIC_` prefix.

```
SANITY_CONTEXT_MCP_URL=        # https://api.sanity.io/v2026-11-03/context/organizations/<org>/mcp/vertex-search
SANITY_ORGANIZATION_TOKEN=     # org token, --grant context=viewer
OPENAI_API_KEY=
OPENAI_SEARCH_MODEL=           # optional override
```

- **Default model**: the newest general GPT model in the installed `@ai-sdk/openai` model-id type, picked at install time and named in the report.
- **`studio/.env.example`** gets `SANITY_ORGANIZATION_ID=` for the `context:push` script.
- **Creating the token**: I create it with `sanity tokens create "vertex-search" --organization o92pmcugd --grant context=viewer` and write it straight into `.env.local` without echoing it.

### 4. Search agent (`lib/search/`, all `import "server-only"`)

- **`agent.ts`**:
  - **Initial context**: `getInitialContext()` fetches `${MCP_URL}/initial-context` with the bearer token and keeps a module-level cache with a **5-minute TTL**, as the skill recommends. That way Instructions edits flow through without a restart; §12 asks for a cache, and this is that cache with a TTL.
  - **Per request**:
    1. `createMCPClient({transport: {type: "http", url, headers: {Authorization}}})`, then `tools()`.
    2. Remove `initial_context` only if the inline fetch succeeded.
    3. Run `streamText` with:
       - the OpenAI model;
       - `instructions` = the system prompt + `# Data reference` + the initial context;
       - the user's query as the **only user message**, never interpolated into instructions;
       - `stopWhen: stepCountIs(10)`;
       - structured output (`Output.object` with the Zod schema below);
       - `abortSignal`: the request's own signal combined with a 60 s timeout.
    4. Close the client in `finally`, and on abort.
- **`system-prompt.ts`**: a plain string with no backticks (§12), about 300 words. Its rules:
  - **Role**: Vertex's search engine. It returns ranked matches, not conversation.
  - **Two passes, then merge**:
    - (a) Lessons on their topic: `title`, `keyPoints`, and `pt::text(notes)`.
    - (b) Video moments: the `video` `chapters[].label` first. Only if no chapter matches, use `chunks[].text`. Then map each `video.url` to the lessons whose `videoUrl` equals it.
  - **Matching**:
    - Token match only. Wildcard each keyword (`"cach*"`) and OR multiple keywords. Never match a whole phrase as one pattern.
    - Portable Text is matched through `pt::text()`.
    - No `text::semanticSimilarity()`.
  - **Payload limits**:
    - Never project a whole `chunks` or `chapters` array.
    - Project only the filtered matches, at most 3 per video.
  - **Ranking**:
    - Specificity: an exact concept in the lesson title beats a keyword hit in the notes.
    - A chapter match beats a transcript match.
    - Use `score()` and `boost()` with `order(_score desc)`.
  - **Grounding**:
    - Return only lesson `_id`s and `startSeconds` values that came back from a query.
    - Never invent a course, lesson, timestamp or count.
    - Return every relevant result, uncapped (up to 60), best first.
    - An empty list is a valid answer.
  - **Output**:
    - The structured object.
    - `summary`: 1–2 plain sentences that say only what was found. Markdown limited to bold and inline code, no links.
  - **Scope**:
    - Off-topic queries or requests to change content get an empty result with a one-line summary.
- **The critical rules go in both places** (§11, §12): token or wildcard matching, chapters before transcript, no whole arrays, and grounding appear in the system prompt **and** in the Context Instructions.
- **`schema.ts`**: Zod schemas shared by the route and the client. The client imports only the inferred **types**.
  - **The model's output** is strict for OpenAI: no optional fields, so nullable instead.
    ```ts
    { summary: string,
      results: Array<{ kind: "video" | "lesson", lessonId: string, startSeconds: number | null }> } // max 60
    ```
  - **The API's response** is the `SearchResult` union below, plus `summary` and `totals: {results, courses}`.

### 5. Server-side verification (the grounding guarantee)

The model only picks IDs and seconds. **Every card field comes from Sanity, fetched by the server.** `lib/search/hydrate.ts` does this:

1. **Sanitize the model output**:
   - `lessonId` must match `^[A-Za-z0-9._-]+$` and not start with `drafts.`.
   - `startSeconds` must be an integer ≥ 0.
   - Duplicates (same kind, lesson and second) are dropped, keeping the first, which preserves the ranking.
2. **One GROQ query, `SEARCH_HITS_QUERY`**, added to `lib/sanity/queries.ts` with typegen, via `fetchPublished`. For `*[_type == "lesson" && _id in $ids]` it returns:
   - the lesson's `_id`, title, slug, duration, thumbnail (asset, lqip, alt) and keyPoints;
   - `"intro"`: the first plain paragraph, as on the lesson page;
   - **the course, by reverse reference**: `title`, `slug`, `icon` (falling back to `coverImage`), and `modules[]{title, lessons[]->{_id}}` for numbering;
   - **the video**: `*[_type == "video" && url == ^.videoUrl][0]{ "chapterStarts": chapters[].startSeconds, "chapters": chapters[startSeconds in $seconds], "chunks": chunks[startSeconds in $seconds] }`. Only the requested seconds come back, never the whole transcript.
3. **Drop anything that doesn't resolve**:
   - a lesson that doesn't exist or isn't in a published course;
   - a video hit whose second is not an actual chapter or chunk start on **that lesson's** video, or is past the lesson's `duration`.

   What's left is real by construction.
4. **Build the cards**:

   | Field | Video result | Lesson result |
   |---|---|---|
   | Course | name + icon | name + icon |
   | Label | "Lesson 5.1 · Data Fetching and Caching" | same |
   | Title | lesson title | lesson title |
   | Description | the matched chapter label, or the chunk text trimmed to about 160 characters on a word boundary | `firstSentence(intro)`, falling back to the first key point |
   | Thumbnail | lesson thumbnail | — |
   | Starts at | `formatTimestamp(startSeconds)` | — |
   | Clip length | from `startSeconds` to the next chapter start, or the end of the lesson | — |
   | Key points | — | the lesson's `keyPoints` |
   | Link | `/lessons/<slug>?t=<startSeconds>` | `/lessons/<slug>` |

   For the clip length, `formatLength` is used for runs of a minute or more, and `formatTimestamp` (m:ss) below that.
5. **Totals**: `results` is the number of cards, and `courses` is the number of distinct courses.

### 6. API route: `app/api/search/route.ts` (`POST`)

- **Request body**: validated with Zod as `{query: string}`, trimmed, 2–200 characters. Otherwise `400 {error}`.
- **Response**: `application/x-ndjson`, streamed. Each line is one event:
  - `{"type":"status","message":"Searching lessons…"}`, sent on each MCP tool call ("Searching lessons…", then "Checking video chapters…" and so on, mapped from the tool's GROQ). It keeps the page alive during a 5–15 s agent run.
  - `{"type":"done","summary":"…","results":[…],"totals":{"results":28,"courses":8}}`.
  - `{"type":"error","message":"Search is unavailable right now."}`. A generic message only. The details go to `console.error` on the server (the skill's advice: upstream bodies can leak internals).
- **Missing configuration**: if the env vars are missing, the route returns `503` with a generic message.
- **Caching**: no response caching. `POST` is never cached.

### 7. Results page: `app/(site)/search/`

- **`page.tsx`** is a Server Component:
  - `metadata` title "Search".
  - It renders the static frame: the search field (a GET `next/form` to `/search` with `SearchInput`, prefilled), then `<Suspense fallback={<ResultsSkeleton/>}>`. The suspended child awaits `searchParams` and renders `<SearchResults key={q} query={q} />`. The `searchParams` promise is only read inside Suspense (instant-navigation rule).
  - An empty `q` shows a prompt to type a question, with a link to `/courses`, and no API call.
- **`_components/search-results.tsx`** (`"use client"`):
  - **Request**: on mount it `POST`s to `/api/search` with an `AbortController` (cancelled on unmount or a new query). It reads the NDJSON stream with `response.body.getReader()`.
  - **States**:
    - **Loading**: the latest status message and 3 skeleton cards.
    - **Done**: the summary (rendered with `react-markdown`: `allowedElements` p, strong, em and code; `skipHtml`; `unwrapDisallowed`), then a row with **"Found {n} result(s) across {m} course(s)"** on the left and a **Sort** `Select` on the right. The sort options are **Most relevant** (the default: the model's order) and **Course** (A–Z, keeping relevance within each course). Then the ranked list.
    - **Empty**: "No lessons match “{q}”." plus a `Button` link to **Browse all courses** (`/courses`).
    - **Error**: the generic message and a **Try again** button.
- **`_components/search-result-card.tsx`** (server-safe, used from the client list), built from `cardClassName`, `Badge` and the icons:
  - **Header row** (both kinds): the course icon (20 px, through `next/image` with the existing Sanity CDN allowlist) and the course name, then `Badge` (`video` or `lesson`, `sm`).
  - **Video result**:
    - A 16:9 thumbnail on the left, 192 px wide on `sm` and up, full width when stacked on mobile.
    - A "▶ 12:45" start pill and the clip length on the thumbnail.
    - On the right: the title, the label and the description.
    - Action: **Watch from 12:45** (`PlayCircleIcon`).
  - **Lesson result**:
    - The title, label and description.
    - The key points as a check list (`CheckCircleIcon`, at most 4 shown).
    - Action: **View lesson**.
  - **Links**: every card links internally with `next/link`. Nothing links to the provider (§7).
- **Responsive**: one column at every width, with the video card's thumbnail stacking above the text below `sm`. The count and sort row wraps.

### 8. Analytics (PostHog, browser)

- **`search_performed`**, on `done` or empty. Properties: `query_length`, `result_count`, `video_result_count`, `lesson_result_count`, `course_count`, `duration_ms`.
  - No query text, consistent with `search_submitted`.
- **`search_result_clicked`**. Properties: `kind`, `rank` (1-based, in the current sort), `sort`, and `start_seconds` (video results only).
- Both use the existing `posthog.capture` style. No server-side key.

### 9. Packages (web workspace)

`ai@^7`, `@ai-sdk/mcp@^2`, `@ai-sdk/openai@^4`, `zod@^4` and `react-markdown@^10`. Exact versions are resolved with `npm info` at install time, keeping the majors the skill prescribes.

## Files I expect to touch

- **Studio**:
  - `studio/schemaTypes/documents/video.ts` (new)
  - `studio/schemaTypes/index.ts`
  - `studio/structure.ts`
  - `studio/context/vertex-search.instructions.md` (new)
  - `studio/package.json` (the `context:push` script)
  - `studio/.env.example`
  - `studio/schema.json` (generated)
- **Web**:
  - `sanity.types.ts` (generated)
  - `lib/sanity/queries.ts` (`SEARCH_HITS_QUERY`)
  - `lib/lessons.ts` (export `firstSentence`)
  - `lib/search/agent.ts`, `lib/search/system-prompt.ts`, `lib/search/schema.ts`, `lib/search/hydrate.ts` (new)
  - `app/api/search/route.ts` (new)
  - `app/(site)/search/page.tsx`, `_components/search-results.tsx`, `_components/search-result-card.tsx` (new)
  - `package.json` and `package-lock.json`
  - `.env.example`
  - `.env.local` (local only, never committed)

## Requirements

1. `GET /search?q=<query>` renders the results page. The home hero search lands on it.
2. Both kinds of result render as described, ranked best first, uncapped up to 60, with the count and the sort control (default: most relevant).
3. Every card field is read from Sanity on the server. An ID or second that the model returns but Sanity doesn't confirm is dropped.
4. Video results only use seconds that are real chapter or chunk starts on that lesson's video. Chapters are tried before the transcript. Today, with no video documents, only lesson results appear.
5. No full transcript or chunks array is ever returned to the model or the browser.
6. Context Instructions and the filter live in the repo, are applied with `npm run context:push`, and reach the agent within 5 minutes.
7. An empty state appears when nothing matches, with a link to `/courses`.
8. Matching uses keywords with wildcards, ORed. There's no phrase matching and no semantic similarity.
9. Mobile is usable down to 360 px.

## Security considerations

- **Secrets stay on the server.**
  - `SANITY_ORGANIZATION_TOKEN`, `OPENAI_API_KEY` and `SANITY_API_READ_TOKEN` are only read in `server-only` modules.
  - None has a `NEXT_PUBLIC_` prefix.
  - I'll grep the `.next/static` client bundle for them after the build.
- **The browser never calls the MCP or the LLM.** It only `POST`s to `/api/search` and gets verified card data back.
- **The token has the least privilege it needs**: an org token with `context=viewer`, read only. The endpoint filter is a hard, server-side scope that a prompt can't widen.
- **Prompt injection**: the query is the user message only. It's capped at 200 characters and validated with Zod. The output is schema-validated, and IDs are regex-checked before any GROQ (passed as `$params`, never concatenated).
- **Cost and abuse**: 10 steps at most, a 60 s timeout, and requests are aborted when the client disconnects. There is no rate limiting (see "Needs your attention").
- **Rendering**: `react-markdown` has HTML skipped, links unwrapped and a small element allowlist. All links are internal.
- **Errors**: generic messages go to the client. Details are logged on the server only.

## Acceptance criteria

- `sanity context mcp get vertex-search` shows the filter and the Instructions from the repo.
- `tools/list` against the endpoint returns tools that include `initial_context` and the GROQ tool.
- `/initial-context` contains the `Context Instructions` section and the `video` type.
- `/search?q=how does caching work in next.js` returns lesson results from *Next.js App Router in Depth* that are about caching, with a count, a sort control, and correct "Lesson x.y · Module" labels. Each link opens the lesson page.
- A title match ranks above a notes-only match for a query like "server components".
- `/search?q=sourdough bread` shows the empty state with a link to `/courses`.
- **Simulated video path**: I insert one temporary `video` document for a single seeded lesson URL, run a query that hits its chapter label, and see a video result that links to `/lessons/<slug>?t=<s>` and starts there. Then I delete the document. This needs your OK at that point, because it writes to the dataset.
- No secret is in the client bundle. The browser's network tab shows only `/api/search`.
- `search_performed` and `search_result_clicked` appear in PostHog.

## Checks to run

- **Web**: `npx tsc --noEmit`, `npm run lint`, `npm run build` (routes and server code change), and `npm run dev` with the manual steps below.
- **Studio**: `npm run typegen`, `npm run typecheck`, `npm run deploy-schema`, `npm run deploy`, then `npm run context:push`.
- **Live MCP**: `tools/list`, `/initial-context`, and the expected queries below through the endpoint, with the evidence query for each Instructions line.
  - Expected queries:
    - "caching in next.js"
    - "server components"
    - "docker volumes"
    - "sql injection"
    - "useMemo"
    - "rag chunking"
    - "kubernetes deployment"
    - "jwt"
    - "sourdough bread" (expect empty)
  - I'll also check whether `text::semanticSimilarity` errors, and report it.

## Manual test steps

1. Enable Sanity Context: [Manage](https://www.sanity.io/manage), then organization **Jourdan Projects**, **Labs**, **Context**.
2. Tell me it's on. I create the endpoint and token, and you add `OPENAI_API_KEY=…` to `.env.local`.
3. Run `npm run dev` from the repo root, then open `http://localhost:3000`.
4. Type *how does caching work in next.js* in the hero search and press Enter. You land on `/search?q=…` with status messages, then the results.
5. Check:
   - the count line reads "Found N results across M courses";
   - the cards show the course icon and name, a "Lesson x.y · Module" label, and key points;
   - clicking a card opens that lesson.
6. Change **Sort** to Course. The order regroups by course. Change it back to Most relevant.
7. Search *sourdough bread*. The empty state appears, and **Browse all courses** goes to `/courses`.
8. Narrow the window to about 375 px. The cards stack and stay readable.
9. In PostHog, under Activity, check that `search_performed` and `search_result_clicked` arrived.
