import type { Metadata } from "next";
import { CourseTile } from "@/components/cards/course-tile";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, StarIcon } from "@/components/ui/icons";
import { getCourses } from "@/lib/courses";
import { formatDuration } from "@/lib/format";
import { FooterBars } from "./_components/footer-bars";
import { HeroSearch } from "./_components/hero-search";

export const metadata: Metadata = {
  description:
    "Search your learning in plain English. Vertex finds the exact lessons across all your courses.",
};

export default async function HomePage() {
  const courses = await getCourses();

  return (
    <main className="flex flex-1 flex-col">
      <section
        aria-labelledby="hero-title"
        className="flex flex-col items-center border-b border-line px-5 pt-12 pb-12 text-center sm:pt-17 sm:pb-13.5"
      >
        <p className="inline-flex h-10 items-center rounded-sm border border-line bg-primary-100/50 px-4 text-[12px] font-semibold tracking-[0.16em] text-primary-600 uppercase">
          Intelligent Learning
        </p>
        <h1
          id="hero-title"
          className="mt-6 font-display text-[40px] leading-[46px] font-medium text-neutral-900 sm:text-[52px] sm:leading-[60px] md:text-[57px] md:leading-[74px]"
        >
          Search your learning <br className="hidden sm:inline" />
          in plain English.
        </h1>
        <p className="mt-6 max-w-[456px] text-[17px] leading-7 text-neutral-500 sm:text-[19.5px] sm:leading-[33px]">
          Vertex understands what you want to learn and finds the exact lessons across all your
          courses.
        </p>
        <Button
          href="/courses"
          size="xl"
          className="mt-8.5 shadow-md shadow-primary-500/25"
          trailingIcon={<ArrowRightIcon size={22} strokeWidth={1.75} />}
        >
          Explore Courses
        </Button>
        <HeroSearch className="mt-11 w-full max-w-[746px]" />
      </section>

      <section aria-labelledby="all-courses" className="px-5 pt-11 sm:pr-14 sm:pl-13">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="all-courses"
            className="font-display text-[25px] leading-8 font-medium text-neutral-900"
          >
            All Courses
          </h2>
          <Button
            href="/courses"
            variant="text"
            trailingIcon={<ArrowRightIcon size={18} strokeWidth={1.75} />}
          >
            View all courses
          </Button>
        </div>
        <ul className="mt-5.5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
      </section>

      <div className="mt-[62px] mb-9 flex items-center gap-5 px-5 sm:gap-8 sm:pr-14 sm:pl-13">
        <span className="h-px min-w-6 flex-1 bg-line" />
        <p className="flex items-center gap-5.5 text-[16.5px] leading-6 text-neutral-700">
          <StarIcon size={24} strokeWidth={1.5} className="shrink-0 text-primary-500" />
          New courses and lessons added every week.
        </p>
        <span className="h-px min-w-6 flex-1 bg-line" />
      </div>

      <FooterBars className="mt-auto" />
    </main>
  );
}
