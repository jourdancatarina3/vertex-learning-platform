import "server-only";

import { numberOutline } from "@/lib/outline";
import { postHogLog } from "@/lib/posthog-logs";
import { fetchPublished } from "@/lib/sanity/live";
import { COURSE_QUERY, COURSE_SLUGS_QUERY, COURSES_QUERY } from "@/lib/sanity/queries";
import type { COURSES_QUERY_RESULT } from "@/sanity.types";

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

type CourseSummaryResult = COURSES_QUERY_RESULT[number];

const LEVEL_LABELS = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
} as const satisfies Record<CourseSummaryResult["level"], CourseLevel>;

/** "intermediate" → "Intermediate". */
export function courseLevelLabel(level: CourseSummaryResult["level"]): CourseLevel {
  return LEVEL_LABELS[level];
}

/** Course card data for the home page, catalog and instructor pages. */
export type CourseSummary = {
  slug: string;
  title: string;
  summary: string;
  icon: { src: string; alt: string };
  level: CourseLevel;
  durationMinutes: number;
  moduleCount: number;
  lessonCount: number;
  price: number;
  isPopular: boolean;
  category: { title: string; slug: string };
};

/** Returns null for a course with neither an icon nor a cover image. */
export function toCourseSummary(course: CourseSummaryResult): CourseSummary | null {
  if (!course.icon.src) return null;
  return {
    slug: course.slug,
    title: course.title,
    summary: course.summary,
    icon: { src: course.icon.src, alt: course.icon.alt },
    level: courseLevelLabel(course.level),
    durationMinutes: Math.round((course.durationSeconds ?? 0) / 60),
    moduleCount: course.moduleCount,
    lessonCount: course.lessonCount,
    price: course.price,
    isPopular: course.popular ?? false,
    category: course.category,
  };
}

/** All published courses, popular first, then in creation order. */
export async function getCourses(): Promise<CourseSummary[]> {
  const courses = await fetchPublished(COURSES_QUERY);
  const summaries = courses.flatMap((course) => toCourseSummary(course) ?? []);
  postHogLog("info", "course catalog loaded", {
    course_count: summaries.length,
    skipped_count: courses.length - summaries.length,
  });
  return summaries;
}

/** A course with its instructor, outcomes and numbered outline, or null. */
export async function getCourse(slug: string) {
  const course = await fetchPublished(COURSE_QUERY, { slug });
  if (!course) {
    postHogLog("warn", "course not found", { course_slug: slug });
    return null;
  }
  return {
    ...course,
    level: courseLevelLabel(course.level),
    isPopular: course.popular ?? false,
    durationMinutes: Math.round((course.durationSeconds ?? 0) / 60),
    learningOutcomes: course.learningOutcomes ?? [],
    modules: numberOutline(course.modules ?? []),
  };
}

export type CourseDetail = NonNullable<Awaited<ReturnType<typeof getCourse>>>;

/** For `generateStaticParams`. */
export async function getCourseSlugs() {
  return fetchPublished(COURSE_SLUGS_QUERY);
}
