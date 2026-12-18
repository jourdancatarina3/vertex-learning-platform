# Implementation prompt: Search follow-ups (cheap model, rate limit, video and mobile checks, embeddings)

## Goal

Close the open items from `prompts/intelligent-search.md`:

1. **Cheap model.** Search must run on a low-cost OpenAI model only.
2. **Rate limit** on `POST /api/search`, so nobody can run up the OpenAI bill.
3. **Video results tested end to end**, using a temporary `video` document (you approved this).
4. **Mobile layout checked** at 375 px.
5. **Embeddings (semantic search).** Only if you confirm it in the question panel. Otherwise search stays on keyword matching.

## Skills and docs read

- `AGENTS.md` §7, §11, §12 and §13.
- `create-agent-with-sanity-context`: semantic search is available through the GROQ tool once dataset embeddings are on.
- `dial-your-context`: verify every Instructions line with a query.
- `@ai-sdk/openai` docs and its model-id list.
- `sanity datasets embeddings --help`.

## Code and config inspected

- `lib/search/agent.ts` defaults to `gpt-6.3-astra`, a flagship-priced model. There's no `maxOutputTokens` and no reasoning-effort setting.
- `app/api/search/route.ts` has no rate limiting.
- `sanity datasets embeddings status production` reports **disabled**. The CLI can turn it on with `enable production --projection "{…}" --wait`.
- The model ids available in the installed provider include `gpt-5.4-nano` and `gpt-5.4-mini`, OpenAI's low-cost tiers.

## Decisions

### 1. Cheap model

- **Default model**: `gpt-5.4-nano`, the cheapest tier.
  - I'll run the same 9 expected queries on it as before.
  - If it returns wrong results, I'll fall back to `gpt-5.4-mini`, the next cheapest tier. I'll report which one I picked and why.
- **No expensive fallback in code.** `OPENAI_SEARCH_MODEL` only accepts a small allowlist of cheap ids: `gpt-5.4-nano`, `gpt-5.4-mini`, `gpt-5-nano` and `gpt-5-mini`. Any other value is ignored and the default is used, with a server warning.
- **Lower cost per search**:
  - `providerOptions.openai.reasoningEffort: "low"`.
  - `maxOutputTokens: 4000` per step.
  - Steps capped at 8 (down from 10).

### 2. Rate limit (`lib/search/rate-limit.ts`, server only)

- **The limit**: each client IP may make 8 searches per minute and 60 per day. An over-limit request is rejected before any MCP or OpenAI call.
- **Over the limit**: `429` with `Retry-After` and the message "Too many searches. Try again in a minute." The results page shows it with a **Try again** button.
- **Client IP**: the first `x-forwarded-for` entry, then `x-real-ip`, then `"unknown"`.
- **Storage**: an in-memory map that prunes itself. It's per server instance, so on a multi-instance deploy it limits each instance separately. That's stated in a code comment and in "Needs your attention". A shared store (for example Upstash) is the upgrade path, and is not built here.
- **Signed-in users**: not exempted. The limit is the same for everyone.

### 3. Video path test (temporary data, with your approval)

1. Import one document, `video-youtube-test-search`, with `url` = the seeded `videoUrl` of *Caching and revalidation*.
   - It has 3 chapters, at 0 ("Intro"), 95 ("Full route cache") and 210 ("On-demand revalidation with tags").
   - It has 2 transcript chunks.
   - All seconds are below the lesson's duration.
2. Search *on-demand revalidation*. I expect a **video result** that links to `/lessons/nextjs-app-router-in-depth-caching-and-revalidation?t=210`, plus lesson results. I'll open the link and check that the embed starts at 3:30.
3. Search a word that appears only in a chunk, to check the transcript fallback ("Mentioned at").
4. Delete the document with `sanity documents delete`, and confirm `count(*[_type == "video"]) == 0`.

The document holds made-up chapter labels, so it must not stay in the dataset.

### 4. Mobile check

- In the browser, on a `localhost:3000` page, inject a 375 px wide same-origin `<iframe>` showing `/search?q=…`, then screenshot it.
  - The browser can't shrink its own window that far, and headless Chrome hangs on the streaming request.
- Fix any overflow or cramped layout I find, keeping the desktop layout unchanged.

### 5. Embeddings (only if you confirm)

1. `sanity datasets embeddings enable production --projection "{title, keyPoints, \"notes\": pt::text(notes), \"chapters\": chapters[].label}" --wait`.
2. Hybrid ranking: keep keyword `match` for precision, and add `boost(text::semanticSimilarity("<query>"), 1)` to `score()`. This is verified against the live endpoint first.
3. Update the Context Instructions and the system prompt: lift the "embeddings are off" rule and add the hybrid pattern. Then push and re-run the expected queries.

If you don't confirm, nothing changes here.

## Files I expect to touch

- `lib/search/agent.ts`
- `lib/search/rate-limit.ts` (new)
- `app/api/search/route.ts`
- `app/(site)/search/_components/search-results.tsx` (the 429 message)
- `app/(site)/search/_components/search-result-card.tsx` and `search-results.tsx`, only if mobile needs fixes
- `.env.example` (the allowed models)
- Only if embeddings are on:
  - `lib/search/system-prompt.ts`
  - `studio/context/vertex-search.instructions.md`

## Security considerations

- The cheap-model allowlist means a misconfigured env can't switch on a costly model.
- The rate limit runs before any paid call. It uses IP data only, which is never logged or sent anywhere.
- The test document is temporary and is deleted in the same session. Nothing else in the dataset is written.

## Acceptance criteria

- The search logs and code show only an allowlisted cheap model in use, and the 9 expected queries still return correct, grounded results.
- The 9th request within a minute from one IP gets `429` and the page shows the message.
- A video result appears with "Chapter at 3:30" and opens the lesson at `?t=210`. A transcript-only hit shows "Mentioned at".
- After cleanup, the video document count is 0.
- At 375 px there's no horizontal scroll, and the cards stack.
- Type check, lint and build pass.

## Checks to run

- `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- Live API runs of the 9 queries.
- A rate-limit loop with `curl`.
- The video test and its cleanup.
- If embeddings are on: `npm run context:push` and a `/initial-context` check.

## Manual test steps

1. Search *caching* on the home page. Results appear, and in the server log the model is `gpt-5.4-nano` (or `-mini`).
2. Run 9 quick searches from one browser. The 9th shows "Too many searches. Try again in a minute."
3. In DevTools device mode at 375 px, `/search?q=caching` stacks cleanly with no sideways scroll.
