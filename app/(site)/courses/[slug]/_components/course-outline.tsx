"use client";

import Link from "next/link";
import posthog from "posthog-js";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDownIcon, PlayCircleIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Plain, serializable outline data (built on the server). */
export type OutlineModule = {
  key: string;
  number: number;
  title: string;
  summary: string;
  /** Formatted, e.g. "1h 12m". */
  duration: string;
  lessons: Array<{
    id: string;
    /** e.g. "2.1". */
    number: string;
    title: string;
    href: string;
    /** Formatted, e.g. "12:45". */
    duration: string | null;
    freePreview: boolean;
  }>;
};

/** Modules shown before "Show all N modules". */
const INITIAL_VISIBLE = 6;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

/*
 * Each row is a native <details>, so it opens with a click, Enter or Space
 * without extra state. The timeline line runs between the number circles:
 * it starts at the first circle's center and stops at the last one's.
 */
function ModuleRow({
  courseModule,
  isFirst,
  isLast,
}: {
  courseModule: OutlineModule;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <li className="relative border-line not-last:border-b">
      {isFirst && isLast ? null : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-[35px] w-px bg-line sm:left-[39.5px]",
            isFirst ? "top-[26px] sm:top-[29px]" : "top-0",
            isLast ? "h-[26px] sm:h-[29px]" : "bottom-0",
          )}
        />
      )}
      <details
        className="group"
        onToggle={(event) => {
          posthog.capture("course_module_toggled", {
            module_number: courseModule.number,
            lesson_count: courseModule.lessons.length,
            opened: event.currentTarget.open,
          });
        }}
      >
        <summary
          className={cn(
            "relative flex cursor-pointer list-none items-center gap-3 rounded-md py-2.5 pr-4 pl-5 sm:gap-6.5 sm:pr-7 sm:pl-5.25 [&::-webkit-details-marker]:hidden",
            focusRing,
          )}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-canvas text-[15px] text-neutral-900 sm:size-9.5 sm:text-[17px]">
            {courseModule.number}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] leading-5 font-medium text-neutral-900">
              {courseModule.title}
            </span>
            <span className="mt-px block text-[12px] leading-[18px] text-neutral-500">
              {courseModule.summary}
            </span>
          </span>
          <span className="shrink-0 text-[12.5px] leading-5 text-neutral-500">
            {courseModule.duration}
          </span>
          <ChevronDownIcon
            size={18}
            strokeWidth={1.75}
            className="shrink-0 text-neutral-700 transition-transform group-open:rotate-180 sm:ml-1.5"
          />
        </summary>
        <ul className="pr-4 pb-3 pl-[64px] sm:pr-[78px] sm:pl-[86px]">
          {courseModule.lessons.map((lesson) => (
            <li key={lesson.id}>
              <Link
                href={lesson.href}
                onClick={() => {
                  posthog.capture("lesson_clicked", {
                    lesson_id: lesson.id,
                    lesson_number: lesson.number,
                    module_number: courseModule.number,
                    free_preview: lesson.freePreview,
                  });
                }}
                className={cn(
                  "group/lesson flex items-center gap-3 rounded-sm py-2 text-[13.5px] leading-5",
                  focusRing,
                )}
              >
                <PlayCircleIcon size={16} strokeWidth={1.75} className="shrink-0 text-primary-500" />
                <span className="w-7 shrink-0 text-neutral-500 tabular-nums">{lesson.number}</span>
                <span className="min-w-0 flex-1 text-neutral-700 transition-colors group-hover/lesson:text-primary-600">
                  {lesson.title}
                  {lesson.freePreview ? (
                    <Badge variant="lesson" size="sm" className="ml-2.5 align-[1px] whitespace-nowrap">
                      Free preview
                    </Badge>
                  ) : null}
                </span>
                {lesson.duration ? (
                  <span className="shrink-0 text-neutral-500 tabular-nums">{lesson.duration}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

export function CourseOutline({
  modules,
  className,
}: {
  modules: OutlineModule[];
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const hasMore = modules.length > INITIAL_VISIBLE;
  const visible = showAll || !hasMore ? modules : modules.slice(0, INITIAL_VISIBLE);

  return (
    <div className={cn("relative z-10", className)}>
      <ol id="course-modules" className="rounded-md border border-line bg-canvas">
        {visible.map((courseModule, index) => (
          <ModuleRow
            key={courseModule.key}
            courseModule={courseModule}
            isFirst={index === 0}
            isLast={index === visible.length - 1}
          />
        ))}
      </ol>
      {hasMore ? (
        <button
          type="button"
          aria-expanded={showAll}
          aria-controls="course-modules"
          onClick={() => {
            const next = !showAll;
            setShowAll(next);
            posthog.capture("course_modules_toggled", {
              expanded: next,
              module_count: modules.length,
            });
          }}
          className={cn(
            "absolute bottom-0 left-1/2 inline-flex h-[43px] -translate-x-1/2 translate-y-1/2 items-center gap-5.5 rounded-sm border border-line bg-canvas px-6 text-[14px] font-medium whitespace-nowrap text-neutral-900 transition-colors hover:bg-white",
            focusRing,
          )}
        >
          {showAll ? "Show fewer modules" : `Show all ${modules.length} modules`}
          <ChevronDownIcon
            size={18}
            strokeWidth={1.75}
            className={cn("text-neutral-700 transition-transform", showAll && "rotate-180")}
          />
        </button>
      ) : null}
    </div>
  );
}
