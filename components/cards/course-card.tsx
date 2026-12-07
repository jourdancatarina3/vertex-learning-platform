import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { cardClassName } from "@/components/ui/card";
import { BarChartIcon, ClockIcon, FolderIcon } from "@/components/ui/icons";

type CourseCardProps = {
  title: string;
  description: string;
  /** Course icon/logo; rendered in a 40×40 tile. */
  icon: ReactNode;
  level: string;
  duration: string;
  moduleCount: number;
  href?: string;
  className?: string;
};

/** Compact horizontal course card (design system "Course Card"). */
export function CourseCard({
  title,
  description,
  icon,
  level,
  duration,
  moduleCount,
  href,
  className,
}: CourseCardProps) {
  const content = (
    <>
      <div className="flex gap-4.5">
        <div className="size-10 shrink-0 overflow-hidden rounded-sm">{icon}</div>
        <div className="min-w-0">
          <h3 className="text-[15px] leading-[22px] font-medium text-neutral-900">{title}</h3>
          <p className="mt-1.5 text-[13px] leading-5 text-neutral-500">{description}</p>
        </div>
      </div>
      <ul className="mt-auto flex max-w-76 flex-wrap items-center justify-between gap-x-2 gap-y-2 pt-6 text-small text-neutral-500">
        <li className="flex items-center gap-1.5">
          <BarChartIcon variant="filled" size={14} className="text-neutral-700" />
          {level}
        </li>
        <li className="flex items-center gap-1.5">
          <ClockIcon size={16} className="text-neutral-700" />
          {duration}
        </li>
        <li className="flex items-center gap-1.5">
          <FolderIcon size={16} className="text-neutral-700" />
          {moduleCount} {moduleCount === 1 ? "module" : "modules"}
        </li>
      </ul>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          cardClassName,
          "transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
          className,
        )}
      >
        {content}
      </Link>
    );
  }
  return <article className={cn(cardClassName, className)}>{content}</article>;
}
