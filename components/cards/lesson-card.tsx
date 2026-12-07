import Link from "next/link";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { cardClassName } from "@/components/ui/card";
import { ExternalLinkIcon, PlayCircleIcon } from "@/components/ui/icons";

type LessonCardProps = {
  /** "video" = a matched moment in the lesson video; "lesson" = the lesson itself. */
  kind: "video" | "lesson";
  title: string;
  description: string;
  /** Lesson page; for video moments include the start-seconds param. */
  href: string;
  /** Footer meta, joined with dots, e.g. ["Lesson 5.1", "12:45"] or ["Module 5"]. */
  meta: string[];
  /** Defaults to "Watch video" / "View lesson". */
  ctaLabel?: string;
  className?: string;
};

export function LessonCard({
  kind,
  title,
  description,
  href,
  meta,
  ctaLabel,
  className,
}: LessonCardProps) {
  const isVideo = kind === "video";
  const label = ctaLabel ?? (isVideo ? "Watch video" : "View lesson");

  return (
    <article className={cn(cardClassName, className)}>
      <Badge variant={kind} size="sm" className="self-start" />
      <h3 className="mt-2 text-[15px] leading-[22px] font-medium text-neutral-900">{title}</h3>
      <p className="mt-2 text-[13px] leading-5 text-neutral-500">{description}</p>
      <div className="mt-auto flex items-center justify-between gap-4 pt-2">
        <p className="text-[13px] leading-5 text-neutral-500">
          {meta.map((item, index) => (
            <span key={`${index}-${item}`}>
              {index > 0 ? (
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
              ) : null}
              {item}
            </span>
          ))}
        </p>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xs text-[13px] leading-5 font-medium text-primary-500 transition-colors hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
        >
          {isVideo ? <PlayCircleIcon size={16} /> : null}
          {label}
          <span className="sr-only">: {title}</span>
          {isVideo ? null : <ExternalLinkIcon size={16} />}
        </Link>
      </div>
    </article>
  );
}
