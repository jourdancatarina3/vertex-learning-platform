import { CourseTile } from "@/components/cards/course-tile";
import { cn } from "@/lib/cn";
import type { CourseSummary } from "@/lib/courses";
import { formatDuration } from "@/lib/format";

/** The course tile grid shared by the home page and the catalog. */
export function CourseGrid({
  courses,
  className,
}: {
  courses: CourseSummary[];
  className?: string;
}) {
  return (
    <ul className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-3", className)}>
      {courses.map((course) => (
        <li key={course.slug}>
          <CourseTile
            href={`/courses/${course.slug}`}
            title={course.title}
            summary={course.summary}
            icon={course.icon}
            level={course.level}
            duration={formatDuration(course.durationMinutes)}
            moduleCount={course.moduleCount}
          />
        </li>
      ))}
    </ul>
  );
}
