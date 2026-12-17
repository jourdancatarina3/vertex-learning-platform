import type { Metadata } from "next";
import { CourseGrid } from "@/components/cards/course-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCourses } from "@/lib/courses";
import { FooterBars } from "../_components/footer-bars";

export const metadata: Metadata = {
  title: "All Courses",
  description: "Browse every Vertex course.",
};

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <main className="flex flex-1 flex-col">
      <div className="px-5 pt-6 pb-16 sm:pt-8.5 sm:pr-[46px] sm:pl-[36px]">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "All Courses" }]} className="sm:pl-px" />

        <div className="mt-9 flex flex-col gap-1 px-0.5 sm:flex-row sm:items-baseline sm:justify-between">
          <h1 className="font-display text-[25px] leading-8 font-medium text-neutral-900">
            All Courses
          </h1>
          <p className="text-[13px] leading-5 text-neutral-500">
            {courses.length} {courses.length === 1 ? "course" : "courses"}
          </p>
        </div>

        {courses.length > 0 ? (
          <CourseGrid courses={courses} className="mt-5.5" />
        ) : (
          <p className="mt-5.5 text-body text-neutral-500">No courses yet. Check back soon.</p>
        )}
      </div>

      <FooterBars className="mt-auto" />
    </main>
  );
}
