import "server-only";

import { courseLevelLabel } from "@/lib/courses";
import { adjacentLessons, findLessonPosition, numberOutline } from "@/lib/outline";
import { fetchPublished } from "@/lib/sanity/live";
import { LESSON_QUERY, LESSON_SLUGS_QUERY } from "@/lib/sanity/queries";

/** The first sentence of a paragraph ("Next.js" doesn't end one: a stop must be followed by a space). */
export function firstSentence(text: string): string {
  return text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
}

/**
 * A lesson with its course (derived by reverse reference), the course outline,
 * the lesson's position in it ("Lesson 2.1" in "Data Fetching and Caching"),
 * and its neighbours in course order. `course` and `position` are null for a
 * lesson no published course uses.
 */
export async function getLesson(slug: string) {
  const lesson = await fetchPublished(LESSON_QUERY, { slug });
  if (!lesson) return null;

  const course = lesson.course
    ? {
        ...lesson.course,
        level: courseLevelLabel(lesson.course.level),
        modules: numberOutline(lesson.course.modules ?? []),
      }
    : null;

  // The notes' first plain paragraph doubles as the lesson overview; its first sentence is the subtitle.
  const intro = lesson.intro?.trim() || null;

  return {
    ...lesson,
    freePreview: lesson.freePreview ?? false,
    keyPoints: lesson.keyPoints ?? [],
    resources: lesson.resources ?? [],
    intro,
    subtitle: intro ? firstSentence(intro) : null,
    course,
    position: course ? findLessonPosition(course.modules, lesson._id) : null,
    ...(course ? adjacentLessons(course.modules, lesson._id) : { previous: null, next: null }),
  };
}

export type LessonDetail = NonNullable<Awaited<ReturnType<typeof getLesson>>>;

/** For `generateStaticParams`. */
export async function getLessonSlugs() {
  return fetchPublished(LESSON_SLUGS_QUERY);
}
