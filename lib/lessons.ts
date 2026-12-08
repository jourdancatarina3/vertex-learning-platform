import "server-only";

import { findLessonPosition, numberOutline } from "@/lib/outline";
import { fetchPublished } from "@/lib/sanity/live";
import { LESSON_QUERY, LESSON_SLUGS_QUERY } from "@/lib/sanity/queries";

/**
 * A lesson with its course (derived by reverse reference), the course outline,
 * and the lesson's position in it ("Lesson 2.1" in "Data Fetching and Caching").
 * `course` and `position` are null for a lesson no published course uses.
 */
export async function getLesson(slug: string) {
  const lesson = await fetchPublished(LESSON_QUERY, { slug });
  if (!lesson) return null;

  const course = lesson.course
    ? { ...lesson.course, modules: numberOutline(lesson.course.modules ?? []) }
    : null;

  return {
    ...lesson,
    isFreePreview: lesson.isFreePreview ?? false,
    keyPoints: lesson.keyPoints ?? [],
    resources: lesson.resources ?? [],
    course,
    position: course ? findLessonPosition(course.modules, lesson._id) : null,
  };
}

export type LessonDetail = NonNullable<Awaited<ReturnType<typeof getLesson>>>;

/** For `generateStaticParams`. */
export async function getLessonSlugs() {
  return fetchPublished(LESSON_SLUGS_QUERY);
}
