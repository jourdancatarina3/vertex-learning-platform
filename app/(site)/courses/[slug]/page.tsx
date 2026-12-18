import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCourse, getCourseSlugs } from "@/lib/courses";
import { formatDuration, formatTimestamp } from "@/lib/format";
import { moduleDurationSeconds } from "@/lib/outline";
import { CourseHero } from "./_components/course-hero";
import { CourseOutline, type OutlineModule } from "./_components/course-outline";
import { CourseProgress } from "./_components/course-progress";
import { LearningOutcomes } from "./_components/learning-outcomes";

export async function generateStaticParams() {
  return getCourseSlugs();
}

export async function generateMetadata({
  params,
}: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return {};
  return { title: course.title, description: course.summary };
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const modules: OutlineModule[] = course.modules.map((courseModule) => {
    const seconds = moduleDurationSeconds(courseModule);
    return {
      key: courseModule._key,
      number: courseModule.number,
      title: courseModule.title,
      summary: courseModule.summary,
      duration: formatDuration(Math.round(seconds / 60)),
      lessons: courseModule.lessons.map((lesson) => ({
        id: lesson._id,
        number: lesson.number,
        title: lesson.title,
        href: `/lessons/${lesson.slug}`,
        duration: lesson.duration ? formatTimestamp(lesson.duration) : null,
        freePreview: lesson.freePreview ?? false,
      })),
    };
  });

  // Progress tracking isn't built yet: every learner starts at lesson 1.1 with 0%.
  const firstLesson = modules.flatMap((courseModule) => courseModule.lessons)[0];
  const cta = { label: "Start Learning", href: firstLesson?.href };
  const duration = formatDuration(course.durationMinutes);

  return (
    <main className="flex flex-1 flex-col">
      <div className="px-5 pt-6 sm:pt-8.5 sm:pr-[46px] sm:pl-[36px]">
        <Breadcrumbs
          items={[{ label: "All Courses", href: "/courses" }, { label: course.title }]}
          className="sm:pl-px"
        />

        <CourseHero course={course} duration={duration} cta={cta} className="mt-9" />

        {course.learningOutcomes.length > 0 ? (
          <LearningOutcomes outcomes={course.learningOutcomes} className="mt-10.5" />
        ) : null}

        <section aria-labelledby="course-content" className="mt-8 sm:mt-[29px]">
          <div className="flex flex-col gap-1 px-0.5 sm:flex-row sm:items-baseline sm:justify-between">
            <h2
              id="course-content"
              className="font-display text-[20.5px] leading-8 font-medium text-neutral-900"
            >
              Course Content
            </h2>
            <p className="text-[13px] leading-5 text-neutral-500">
              {course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"}
              <span aria-hidden="true" className="mx-2.5">
                •
              </span>
              {duration}
            </p>
          </div>
          <CourseOutline modules={modules} className="mt-3.5" />
        </section>
      </div>

      <CourseProgress percent={0} ctaLabel={cta.label} ctaHref={cta.href} className="mt-auto" />
    </main>
  );
}
