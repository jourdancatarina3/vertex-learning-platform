import "server-only";

import { toCourseSummary } from "@/lib/courses";
import { fetchPublished } from "@/lib/sanity/live";
import { INSTRUCTOR_QUERY, INSTRUCTOR_SLUGS_QUERY } from "@/lib/sanity/queries";

/** An instructor and the published courses they teach, or null. */
export async function getInstructor(slug: string) {
  const instructor = await fetchPublished(INSTRUCTOR_QUERY, { slug });
  if (!instructor) return null;
  return {
    ...instructor,
    courses: instructor.courses.flatMap((course) => toCourseSummary(course) ?? []),
  };
}

export type InstructorDetail = NonNullable<Awaited<ReturnType<typeof getInstructor>>>;

/** For `generateStaticParams`. */
export async function getInstructorSlugs() {
  return fetchPublished(INSTRUCTOR_SLUGS_QUERY);
}
