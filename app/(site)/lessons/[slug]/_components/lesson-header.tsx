import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { ClockIcon, SignalIcon, UsersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { LessonBookmark } from "./lesson-bookmark";

type LessonHeaderProps = {
  title: string;
  slug: string;
  /** e.g. "5.1"; no pill for a lesson outside a course. */
  lessonNumber: string | null;
  subtitle: string | null;
  /** Formatted, e.g. "1h 28m". */
  duration: string;
  level: string | null;
  studentCount: number | null;
  className?: string;
};

function MetaItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5 whitespace-nowrap">
      {icon}
      {children}
    </li>
  );
}

export function LessonHeader({
  title,
  slug,
  lessonNumber,
  subtitle,
  duration,
  level,
  studentCount,
  className,
}: LessonHeaderProps) {
  const iconProps = { size: 17, strokeWidth: 1.5, className: "shrink-0 text-neutral-700" };

  return (
    <header className={className}>
      {lessonNumber ? (
        <Badge variant="popular" size="sm" className="h-[19px] px-2 text-[9.5px] tracking-[0.1em]">
          Lesson {lessonNumber}
        </Badge>
      ) : null}
      <div className={cn("flex items-start justify-between gap-6", lessonNumber && "mt-[14px]")}>
        <h1 className="font-display text-[28px] leading-9 font-medium text-neutral-900 sm:text-[32px] sm:leading-10 md:text-[39px] md:leading-[48px]">
          {title}
        </h1>
        <LessonBookmark lessonSlug={slug} className="mt-[7px]" />
      </div>
      {subtitle ? (
        <p className="mt-[11px] max-w-[470px] text-[14.5px] leading-[26px] text-neutral-500">
          {subtitle}
        </p>
      ) : null}
      <ul className="mt-[22px] flex flex-wrap items-center gap-x-[29px] gap-y-2 text-[11.5px] leading-5 text-neutral-500">
        <MetaItem icon={<ClockIcon {...iconProps} />}>{duration}</MetaItem>
        {level ? <MetaItem icon={<SignalIcon {...iconProps} />}>{level}</MetaItem> : null}
        {studentCount != null ? (
          <MetaItem icon={<UsersIcon {...iconProps} />}>
            {studentCount.toLocaleString("en-US")} {studentCount === 1 ? "student" : "students"}
          </MetaItem>
        ) : null}
      </ul>
    </header>
  );
}
