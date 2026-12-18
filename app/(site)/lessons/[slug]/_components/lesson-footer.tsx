"use client";

import posthog from "posthog-js";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export type FooterLesson = {
  slug: string;
  title: string;
  /** Formatted, e.g. "21m". */
  duration: string;
} | null;

function Meta({ lesson, align }: { lesson: FooterLesson; align: "left" | "right" }) {
  if (!lesson) return null;
  return (
    <p
      className={cn(
        "hidden min-w-0 text-[12px] leading-5 text-neutral-500 sm:block",
        align === "right" && "text-right",
      )}
    >
      <span className="block truncate">{lesson.title}</span>
      <span className="mt-1 block">{lesson.duration}</span>
    </p>
  );
}

/** Previous / next lesson in course order (across modules). */
export function LessonFooter({
  previous,
  next,
  className,
}: {
  previous: FooterLesson;
  next: FooterLesson;
  className?: string;
}) {
  const track = (direction: "previous" | "next", lesson: FooterLesson) => () => {
    posthog.capture("lesson_nav_clicked", { direction, to_lesson_slug: lesson?.slug });
  };

  return (
    <nav
      aria-label="Lesson navigation"
      className={cn(
        "flex items-center gap-4 border-t border-line px-4 py-[21px] sm:gap-7 sm:pr-[29px] sm:pl-[26px]",
        className,
      )}
    >
      <Button
        href={previous ? `/lessons/${previous.slug}` : ""}
        disabled={!previous}
        onClick={track("previous", previous)}
        variant="tertiary"
        size="lg"
        className="gap-3.5 border-line bg-white/40 px-[19px] text-[14px] max-sm:min-w-0 max-sm:flex-1 max-sm:shrink max-sm:px-3 sm:min-w-[158px]"
        leadingIcon={<ArrowLeftIcon size={16} strokeWidth={1.75} className="shrink-0 text-primary-500" />}
      >
        Previous Lesson
      </Button>
      <Meta lesson={previous} align="left" />
      <span className="hidden flex-1 sm:block" />
      <Meta lesson={next} align="right" />
      <Button
        href={next ? `/lessons/${next.slug}` : ""}
        disabled={!next}
        onClick={track("next", next)}
        size="lg"
        className="gap-4 px-[22px] text-[14px] max-sm:min-w-0 max-sm:flex-1 max-sm:shrink max-sm:px-3 sm:min-w-[150px]"
        trailingIcon={<ArrowRightIcon size={16} strokeWidth={1.75} className="shrink-0" />}
      >
        Next Lesson
      </Button>
    </nav>
  );
}
