import { getSearchConfig, runSearchAgent } from "@/lib/search/agent";
import { hydrateResults } from "@/lib/search/hydrate";
import { clientKey, takeSearchToken } from "@/lib/search/rate-limit";
import { searchRequestSchema, type SearchEvent } from "@/lib/search/schema";

const UNAVAILABLE = "Search is unavailable right now. Please try again in a moment.";

/**
 * Search API. The browser posts `{ query }`; the server runs the search agent
 * (Sanity Context MCP + LLM), verifies its picks against Sanity and streams
 * NDJSON `SearchEvent`s: progress lines, then one `done` (or `error`). The
 * MCP, the LLM and every token stay on the server. POST is never cached.
 */
export async function POST(request: Request) {
  const body = searchRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Enter a search between 2 and 200 characters." }, { status: 400 });
  }

  // Before any paid call: per-IP minute and day limits.
  const allowed = takeSearchToken(clientKey(request));
  if (!allowed.ok) {
    return Response.json(
      { error: "Too many searches. Try again in a minute." },
      { status: 429, headers: { "Retry-After": String(allowed.retryAfter) } },
    );
  }

  const config = getSearchConfig();
  if (!config) {
    console.error("[search] missing SANITY_CONTEXT_MCP_URL, SANITY_ORGANIZATION_TOKEN or OPENAI_API_KEY");
    return Response.json({ error: UNAVAILABLE }, { status: 503 });
  }

  const encoder = new TextEncoder();
  let open = true;
  const stream = new ReadableStream<Uint8Array>({
    cancel() {
      open = false;
    },
    async start(controller) {
      const send = (event: SearchEvent) => {
        if (open) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };

      try {
        send({ type: "status", message: "Searching lessons…" });
        let lastStatus = "";
        const picks = await runSearchAgent(body.data.query, config, {
          signal: request.signal,
          onStatus: (message) => {
            if (message === lastStatus) return;
            lastStatus = message;
            send({ type: "status", message });
          },
        });
        send({ type: "status", message: "Checking results…" });
        const { results, totals } = await hydrateResults(picks.results);
        // With nothing verified, any summary the model wrote can't be backed by a card.
        const summary = results.length > 0 ? picks.summary : "";
        send({ type: "done", summary, results, totals });
      } catch (error) {
        // Details stay in the server log; upstream errors can carry internal response bodies.
        if (!request.signal.aborted) console.error("[search] failed", error);
        send({ type: "error", message: UNAVAILABLE });
      } finally {
        if (open) controller.close();
        open = false;
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
