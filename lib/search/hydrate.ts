import "server-only";

import { firstSentence } from "@/lib/lessons";
import { findLessonPosition, numberOutline } from "@/lib/outline";
import { fetchPublished } from "@/lib/sanity/live";
import { SEARCH_HITS_QUERY } from "@/lib/sanity/queries";
import type { SEARCH_HITS_QUERY_RESULT } from "@/sanity.types";
import { MAX_RESULTS, type AgentOutput, type SearchResult, type SearchTotals } from "./schema";

type Hit = SEARCH_HITS_QUERY_RESULT[number];
type Pick = AgentOutput["results"][number];

/** Published document ids only: no drafts, no GROQ syntax. */
const LESSON_ID = /^(?!drafts\.)[A-Za-z0-9._-]{1,128}$/;
const DESCRIPTION_MAX = 160;

/** Trims transcript text to a card-sized snippet on a word boundary. */
function snippet(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= DESCRIPTION_MAX) return clean;
  const cut = clean.slice(0, DESCRIPTION_MAX);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : DESCRIPTION_MAX)}…`;
}

/** Validates the model's picks: well-formed ids, whole seconds, first occurrence wins. */
function sanitize(picks: Pick[]): Pick[] {
  const seen = new Set<string>();
  const clean: Pick[] = [];
  for (const pick of picks) {
    if (!LESSON_ID.test(pick.lessonId)) continue;
    if (pick.kind === "video" && (pick.startSeconds === null || !Number.isInteger(pick.startSeconds) || pick.startSeconds < 0)) {
      continue;
    }
    const key = pick.kind === "video" ? `video:${pick.lessonId}:${pick.startSeconds}` : `lesson:${pick.lessonId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(pick);
    if (clean.length === MAX_RESULTS) break;
  }
  return clean;
}

function buildResult(pick: Pick, hit: Hit): SearchResult | null {
  const course = hit.course;
  if (!course?.slug || !hit.slug || !hit.title) return null;
  const position = findLessonPosition(numberOutline(course.modules ?? []), hit._id);
  if (!position) return null;

  const base = {
    lessonTitle: hit.title,
    course: { title: course.title, slug: course.slug, icon: course.icon },
    lessonLabel: `Lesson ${position.lessonNumber}`,
    moduleTitle: position.moduleTitle,
    duration: hit.duration,
  };

  if (pick.kind === "lesson") {
    const intro = hit.intro?.trim();
    const keyPoints = hit.keyPoints ?? [];
    return {
      ...base,
      kind: "lesson",
      id: `lesson:${hit._id}`,
      href: `/lessons/${hit.slug}`,
      description: intro ? firstSentence(intro) : (keyPoints[0] ?? ""),
      keyPoints,
    };
  }

  // A video moment counts only if Sanity confirms that exact second on this lesson's video.
  const start = pick.startSeconds;
  if (start === null || start >= hit.duration || !hit.video) return null;
  const chapter = hit.video.chapters?.find((item) => item.startSeconds === start);
  const chunk = chapter ? undefined : hit.video.chunks?.find((item) => item.startSeconds === start);
  const matched = chapter?.label ?? chunk?.text;
  if (!matched) return null;

  const nextChapter = (hit.video.chapterStarts ?? [])
    .filter((seconds) => seconds > start)
    .sort((a, b) => a - b)[0];
  const thumbnailUrl = hit.thumbnail?.asset?.url;

  return {
    ...base,
    kind: "video",
    id: `video:${hit._id}:${start}`,
    href: `/lessons/${hit.slug}?t=${start}`,
    description: snippet(matched),
    startSeconds: start,
    clipSeconds: Math.max(1, Math.min(nextChapter ?? hit.duration, hit.duration) - start),
    matchedOn: chapter ? "chapter" : "transcript",
    thumbnail: thumbnailUrl
      ? {
          src: thumbnailUrl,
          alt: hit.thumbnail?.alt ?? hit.title,
          lqip: hit.thumbnail?.asset?.metadata?.lqip ?? null,
        }
      : null,
  };
}

/**
 * Turns the agent's picks into result cards using only data read from
 * Sanity here. Picks that don't resolve to a published lesson in a published
 * course, or to a real chapter/chunk second on that lesson's video, are
 * dropped. The agent's ranking order is kept.
 */
export async function hydrateResults(
  picks: Pick[],
): Promise<{ results: SearchResult[]; totals: SearchTotals }> {
  const clean = sanitize(picks);
  if (clean.length === 0) return { results: [], totals: { results: 0, courses: 0 } };

  const ids = [...new Set(clean.map((pick) => pick.lessonId))];
  const seconds = [
    ...new Set(clean.flatMap((pick) => (pick.kind === "video" && pick.startSeconds !== null ? [pick.startSeconds] : []))),
  ];
  const hits = await fetchPublished(SEARCH_HITS_QUERY, { ids, seconds });
  const byId = new Map(hits.map((hit) => [hit._id, hit]));

  const results = clean.flatMap((pick) => {
    const hit = byId.get(pick.lessonId);
    const result = hit ? buildResult(pick, hit) : null;
    return result ? [result] : [];
  });

  return {
    results,
    totals: {
      results: results.length,
      courses: new Set(results.map((result) => result.course.slug)).size,
    },
  };
}
