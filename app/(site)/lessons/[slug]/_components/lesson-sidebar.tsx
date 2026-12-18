"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  PlayIcon,
} from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/progress-bar";
import { cn } from "@/lib/cn";

/** Plain, serializable outline data (built on the server). */
export type SidebarModule = {
  key: string;
  number: number;
  title: string;
  /** Formatted, e.g. "1h 28m". */
  duration: string;
  /** Every lesson in it is complete (from progress; always false until progress tracking exists). */
  completed: boolean;
  lessons: Array<{
    id: string;
    title: string;
    href: string;
    /** Formatted, e.g. "21m". */
    duration: string;
    current: boolean;
  }>;
};

type LessonSidebarProps = {
  course: { title: string; href: string; icon: { src: string; alt: string } | null };
  modules: SidebarModule[];
  /** 1-based number of the module holding this lesson. */
  currentModule: number;
  progressPercent: number;
  className?: string;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

/** Vertical position of the number circle's center inside a module summary (px). */
const CIRCLE_CENTER = 33;
/** Vertical position of a lesson dot's center inside a lesson row (px). */
const DOT_CENTER = 15;

/* The timeline runs through the circles of every module up to the current one, then down the current module's lessons. */
function Connector({ top, bottom, height }: { top?: number; bottom?: number; height?: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute left-[28px] w-px bg-line"
      style={{ top: top ?? 0, bottom, height }}
    />
  );
}

function ModuleRow({
  courseModule,
  index,
  currentIndex,
}: {
  courseModule: SidebarModule;
  index: number;
  currentIndex: number;
}) {
  const isCurrent = index === currentIndex;
  const [open, setOpen] = useState(isCurrent);
  const isFirst = index === 0;
  // Rows before the current one are joined by the timeline; later rows are divided.
  const joined = index < currentIndex;
  const onTimeline = index <= currentIndex;
  // The line leaves the current circle only when its lessons are showing.
  const lineContinues = joined || (isCurrent && open && courseModule.lessons.length > 0);

  return (
    <li
      className={cn(
        "relative",
        index > currentIndex && "border-t border-line",
        isCurrent && "border-t border-line bg-linear-to-b from-primary-100/60 to-primary-100/0",
      )}
    >
      <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)} className="group">
        <summary
          className={cn(
            "relative flex cursor-pointer list-none items-center gap-3.75 py-3.5 pr-5 pl-3.5 [&::-webkit-details-marker]:hidden",
            focusRing,
          )}
        >
          {onTimeline && !(isFirst && !lineContinues) ? (
            lineContinues ? (
              <Connector top={isFirst ? CIRCLE_CENTER : 0} bottom={0} />
            ) : (
              <Connector height={CIRCLE_CENTER} />
            )
          ) : null}
          <span
            className={cn(
              "relative grid size-7 shrink-0 place-items-center rounded-full text-[12.5px] tabular-nums",
              isCurrent
                ? "bg-primary-500 font-medium text-white"
                : "border border-line bg-canvas text-neutral-900",
            )}
          >
            {courseModule.number}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] leading-[19px] font-medium text-neutral-900">
              {courseModule.title}
            </span>
            <span className="mt-0.5 block text-[11.5px] leading-[17px] text-neutral-500">
              {courseModule.duration}
            </span>
          </span>
          {courseModule.completed && !isCurrent ? (
            <CheckCircleIcon size={19} strokeWidth={1.5} className="shrink-0 text-primary-500" />
          ) : (
            <ChevronDownIcon
              size={16}
              strokeWidth={1.75}
              className="shrink-0 text-primary-500 transition-transform group-open:rotate-180"
            />
          )}
          <span className="sr-only">
            {courseModule.completed ? ", completed" : null}
            {isCurrent ? ", current module" : null}
          </span>
        </summary>
        <ul className={cn("pr-5 pb-4", isCurrent && "pb-5.5")}>
          {courseModule.lessons.map((lesson, lessonIndex) => {
            const isLastLesson = lessonIndex === courseModule.lessons.length - 1;
            return (
              <li key={lesson.id} className="relative">
                {joined ? (
                  <Connector bottom={0} />
                ) : isCurrent ? (
                  isLastLesson ? (
                    <Connector height={DOT_CENTER} />
                  ) : (
                    <Connector bottom={0} />
                  )
                ) : null}
                <Link
                  href={lesson.href}
                  aria-current={lesson.current ? "page" : undefined}
                  className={cn(
                    "group/lesson relative flex items-start gap-3 rounded-sm py-1.5 pl-[57px]",
                    focusRing,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-[12px] left-[25px] size-[7px] rounded-full",
                      lesson.current
                        ? "bg-primary-500"
                        : "border border-neutral-300 bg-canvas",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-[12px] leading-[18px] transition-colors group-hover/lesson:text-primary-600",
                        lesson.current ? "font-medium text-neutral-900" : "text-neutral-500",
                      )}
                    >
                      {lesson.title}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-[11.5px] leading-[17px]",
                        lesson.current ? "text-primary-500" : "text-neutral-500",
                      )}
                    >
                      {lesson.current ? "Now playing" : lesson.duration}
                    </span>
                  </span>
                  {lesson.current ? (
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary-500 text-white">
                      <PlayIcon variant="filled" size={10} className="translate-x-px" />
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </details>
    </li>
  );
}

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(callback: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

/** The outline starts open beside the lesson (lg and up) and collapsed above it on narrow screens. */
function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => true,
  );
}

export function LessonSidebar({
  course,
  modules,
  currentModule,
  progressPercent,
  className,
}: LessonSidebarProps) {
  const isDesktop = useIsDesktop();
  // null until the learner toggles it: then the default follows the breakpoint.
  const [override, setOverride] = useState<boolean | null>(null);
  const expanded = override ?? isDesktop;
  const currentIndex = modules.findIndex((courseModule) => courseModule.number === currentModule);

  return (
    <nav
      aria-label="Course outline"
      className={cn(
        "border-b border-line lg:w-[265px] lg:shrink-0 lg:self-start lg:border-x",
        className,
      )}
    >
      <div className="px-5 pt-6 lg:px-6 lg:pt-[29px]">
        <Link
          href={course.href}
          className={cn(
            "inline-flex items-center gap-2.5 rounded-xs font-display text-[14.5px] leading-6 text-primary-500 transition-colors hover:text-primary-600",
            focusRing,
          )}
        >
          <ArrowLeftIcon size={16} strokeWidth={1.75} />
          Back to course
        </Link>

        <div className="mt-[18px] flex items-center gap-[15px] pb-[13px] lg:pl-px">
          <span className="relative size-[52px] shrink-0 overflow-hidden rounded-sm bg-neutral-100">
            {course.icon ? (
              <Image
                src={course.icon.src}
                alt={course.icon.alt}
                fill
                sizes="52px"
                className="object-cover"
              />
            ) : null}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] leading-[19px] font-medium text-neutral-900">{course.title}</p>
            <p className="mt-1 text-[11.5px] leading-4 text-neutral-500">
              {progressPercent}% complete
            </p>
            <ProgressBar
              value={progressPercent}
              label="Course progress"
              showValue={false}
              className="mt-1.5 w-[71px] [&_[role=progressbar]]:h-1"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="lesson-outline"
          onClick={() => setOverride(!expanded)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between py-[13px] pr-5 pl-5 text-left text-[12.5px] leading-5 font-medium text-neutral-900 lg:pl-6",
            focusRing,
          )}
        >
          Module {currentModule} of {modules.length}
          <ChevronDownIcon
            size={16}
            strokeWidth={1.75}
            className={cn("text-primary-500 transition-transform", !expanded && "-rotate-90")}
          />
        </button>
        <ol
          id="lesson-outline"
          className={cn(
            "lg:px-px",
            override === null ? "max-lg:hidden" : expanded ? null : "hidden",
          )}
        >
          {modules.map((courseModule, index) => (
            <ModuleRow
              // Re-mount when the current module changes, so the new one opens after a client navigation.
              key={`${courseModule.key}:${currentModule}`}
              courseModule={courseModule}
              index={index}
              currentIndex={currentIndex}
            />
          ))}
        </ol>
      </div>
    </nav>
  );
}
