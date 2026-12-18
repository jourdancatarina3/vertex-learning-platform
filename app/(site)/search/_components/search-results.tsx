"use client";

import posthog from "posthog-js";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { cardClassName } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/cn";
import type { SearchEvent, SearchResult, SearchTotals } from "@/lib/search/schema";
import { SearchResultCard } from "./search-result-card";

type Sort = "relevance" | "course";

type State =
  | { status: "loading"; message: string }
  | { status: "done"; summary: string; results: SearchResult[]; totals: SearchTotals }
  | { status: "error"; message: string };

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Reads the NDJSON event stream from `POST /api/search`. */
async function streamSearch(query: string, signal: AbortSignal, onEvent: (event: SearchEvent) => void) {
  const response = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal,
  });
  if (!response.ok || !response.body) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "Search is unavailable right now. Please try again in a moment.");
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) if (line.trim()) onEvent(JSON.parse(line) as SearchEvent);
  }
}

export function ResultsSkeleton({ message = "Searching lessons…" }: { message?: string }) {
  return (
    <div aria-busy="true" className="mt-6">
      <p role="status" className="text-body text-neutral-500">
        {message}
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className={cn(cardClassName, "animate-pulse gap-3 p-3 sm:flex-row sm:gap-4")}>
            <div className="aspect-video w-full shrink-0 rounded-sm bg-neutral-100 sm:w-48" />
            <div className="flex flex-1 flex-col gap-2 pt-1">
              <div className="h-3 w-1/3 rounded-xs bg-neutral-100" />
              <div className="h-4 w-2/3 rounded-xs bg-neutral-100" />
              <div className="h-3 w-1/2 rounded-xs bg-neutral-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Summary({ text }: { text: string }) {
  return (
    <div className="text-body text-neutral-700 [&_code]:rounded-xs [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:text-[13px] [&_strong]:font-medium [&_strong]:text-neutral-900">
      <ReactMarkdown allowedElements={["p", "strong", "em", "code"]} unwrapDisallowed skipHtml>
        {text}
      </ReactMarkdown>
    </div>
  );
}

/**
 * The search results page body. Posts the query to the server search route
 * and renders verified video and lesson results; it never talks to the MCP
 * or the LLM itself. Keyed by query, so a new search starts fresh.
 */
export function SearchResults({ query }: { query: string }) {
  const [state, setState] = useState<State>({ status: "loading", message: "Searching lessons…" });
  const [attempt, setAttempt] = useState(0);
  const [sort, setSort] = useState<Sort>("relevance");

  useEffect(() => {
    const controller = new AbortController();
    const startedAt = performance.now();

    streamSearch(query, controller.signal, (event) => {
      if (event.type === "status") {
        setState({ status: "loading", message: event.message });
      } else if (event.type === "error") {
        setState({ status: "error", message: event.message });
      } else {
        setState({ status: "done", summary: event.summary, results: event.results, totals: event.totals });
        const videos = event.results.filter((result) => result.kind === "video").length;
        posthog.capture("search_performed", {
          query_length: query.length,
          result_count: event.totals.results,
          video_result_count: videos,
          lesson_result_count: event.totals.results - videos,
          course_count: event.totals.courses,
          duration_ms: Math.round(performance.now() - startedAt),
        });
      }
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Search is unavailable right now.",
      });
    });

    return () => controller.abort();
  }, [query, attempt]);

  const sorted = useMemo(() => {
    if (state.status !== "done" || sort === "relevance") return state.status === "done" ? state.results : [];
    // Stable sort: relevance order is kept within each course.
    return [...state.results].sort((a, b) => a.course.title.localeCompare(b.course.title));
  }, [state, sort]);

  if (state.status === "loading") return <ResultsSkeleton message={state.message} />;

  if (state.status === "error") {
    return (
      <div className="mt-6 flex flex-col items-start gap-4">
        <p role="alert" className="text-body text-neutral-700">
          {state.message}
        </p>
        <Button
          variant="tertiary"
          size="md"
          onClick={() => {
            setState({ status: "loading", message: "Searching lessons…" });
            setAttempt((count) => count + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (state.results.length === 0) {
    return (
      <div className="mt-6 flex flex-col items-start gap-3">
        <p className="text-body-lg font-medium text-neutral-900">No lessons match “{query}”.</p>
        <p className="text-body text-neutral-500">
          Try different keywords, or browse the full catalog.
        </p>
        <Button href="/courses" size="md" className="mt-1">
          Browse all courses
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {state.summary ? <Summary text={state.summary} /> : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-body text-neutral-500">
          Found {plural(state.totals.results, "result")} across {plural(state.totals.courses, "course")}
        </p>
        <label className="flex items-center gap-2 text-body text-neutral-500">
          Sort by
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="w-44"
          >
            <option value="relevance">Most relevant</option>
            <option value="course">Course</option>
          </Select>
        </label>
      </div>

      <ol className="mt-4 flex flex-col gap-3">
        {sorted.map((result, index) => (
          <li key={result.id}>
            <SearchResultCard
              result={result}
              onOpen={() =>
                posthog.capture("search_result_clicked", {
                  kind: result.kind,
                  rank: index + 1,
                  sort,
                  ...(result.kind === "video" ? { start_seconds: result.startSeconds } : {}),
                })
              }
            />
          </li>
        ))}
      </ol>
    </div>
  );
}
