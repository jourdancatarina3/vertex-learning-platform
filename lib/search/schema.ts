import { z } from "zod";

/*
 * Search contracts shared by the API route and the results page. The browser
 * imports only the inferred types; validation runs on the server.
 */

export const QUERY_MIN_LENGTH = 2;
export const QUERY_MAX_LENGTH = 200;
export const MAX_RESULTS = 60;

/** `POST /api/search` body. */
export const searchRequestSchema = z.object({
  query: z.string().trim().min(QUERY_MIN_LENGTH).max(QUERY_MAX_LENGTH),
});

/**
 * What the model returns: picks only, never display data. Strict for OpenAI
 * structured outputs (every key required; "absent" is null). The server
 * verifies every pick against Sanity before anything reaches the page.
 */
export const agentOutputSchema = z.object({
  summary: z
    .string()
    .describe("One or two plain sentences on what was found. Bold and inline code only, no links."),
  results: z
    .array(
      z.object({
        kind: z.enum(["video", "lesson"]),
        lessonId: z.string().describe("The lesson _id exactly as a query returned it."),
        startSeconds: z
          .number()
          .int()
          .nullable()
          .describe("Video results: the matched chapter or chunk startSeconds as returned. Lesson results: null."),
      }),
    )
    .describe("Every relevant result, best first."),
});

export type AgentOutput = z.infer<typeof agentOutputSchema>;

type ResultBase = {
  /** Stable React key. */
  id: string;
  lessonTitle: string;
  href: string;
  course: { title: string; slug: string; icon: { src: string | null; alt: string | null } };
  /** e.g. "Lesson 5.1". */
  lessonLabel: string;
  moduleTitle: string;
  description: string;
  /** Lesson length in seconds (for sorting). */
  duration: number;
};

export type VideoResult = ResultBase & {
  kind: "video";
  startSeconds: number;
  /** From the matched second to the next chapter start, or the end of the video. */
  clipSeconds: number;
  matchedOn: "chapter" | "transcript";
  thumbnail: { src: string; alt: string; lqip: string | null } | null;
};

export type LessonResult = ResultBase & {
  kind: "lesson";
  keyPoints: string[];
};

export type SearchResult = VideoResult | LessonResult;

export type SearchTotals = { results: number; courses: number };

/** One NDJSON line of the `POST /api/search` response stream. */
export type SearchEvent =
  | { type: "status"; message: string }
  | { type: "done"; summary: string; results: SearchResult[]; totals: SearchTotals }
  | { type: "error"; message: string };
