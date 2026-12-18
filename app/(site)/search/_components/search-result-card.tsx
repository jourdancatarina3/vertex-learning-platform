import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cardClassName } from "@/components/ui/card";
import { ArrowRightIcon, CheckCircleIcon, ClockIcon, PlayCircleIcon, PlayIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatLength, formatTimestamp } from "@/lib/format";
import type { LessonResult, SearchResult, VideoResult } from "@/lib/search/schema";

const MAX_KEY_POINTS = 4;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

/** Clip lengths under a minute read as m:ss ("0:45"), longer ones as minutes ("6m"). */
function clipLength(seconds: number) {
  return seconds < 60 ? formatTimestamp(seconds) : formatLength(seconds);
}

function CourseRow({ result }: { result: SearchResult }) {
  const { icon, title } = result.course;
  return (
    <div className="flex min-w-0 items-center gap-2">
      {icon.src ? (
        <Image
          src={icon.src}
          alt=""
          width={20}
          height={20}
          className="size-5 shrink-0 rounded-xs object-cover"
        />
      ) : (
        <span aria-hidden="true" className="size-5 shrink-0 rounded-xs bg-neutral-100" />
      )}
      <span className="truncate text-small font-medium text-neutral-700">{title}</span>
      <Badge variant={result.kind} size="sm" className="ml-auto" />
    </div>
  );
}

function Label({ result }: { result: SearchResult }) {
  return (
    <p className="mt-1 text-[13px] leading-5 text-neutral-500">
      {result.lessonLabel}
      <span aria-hidden="true" className="mx-2">
        ·
      </span>
      {result.moduleTitle}
    </p>
  );
}

type CardProps<R extends SearchResult> = {
  result: R;
  /** Called before navigating (analytics). */
  onOpen?: () => void;
};

function VideoCard({ result, onOpen }: CardProps<VideoResult>) {
  const start = formatTimestamp(result.startSeconds);
  return (
    <article className={cn(cardClassName, "gap-3 p-3 sm:flex-row sm:gap-4")}>
      <Link
        href={result.href}
        onClick={onOpen}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-sm bg-neutral-900 sm:w-48"
      >
        {result.thumbnail ? (
          <Image
            src={result.thumbnail.src}
            alt=""
            fill
            sizes="(min-width: 640px) 192px, 100vw"
            placeholder={result.thumbnail.lqip ? "blur" : "empty"}
            blurDataURL={result.thumbnail.lqip ?? undefined}
            className="object-cover"
          />
        ) : null}
        <span className="absolute bottom-2 left-2 inline-flex h-5 items-center gap-1 rounded-xs bg-neutral-900/80 px-1.5 text-[11px] font-medium text-white">
          <PlayIcon size={10} />
          {start}
        </span>
        <span className="absolute right-2 bottom-2 inline-flex h-5 items-center rounded-xs bg-neutral-900/80 px-1.5 text-[11px] font-medium text-white">
          {clipLength(result.clipSeconds)}
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <CourseRow result={result} />
        <h3 className="mt-2 text-[15px] leading-[22px] font-medium text-neutral-900">{result.lessonTitle}</h3>
        <Label result={result} />
        <p className="mt-2 text-[13px] leading-5 text-neutral-700">
          <span className="text-neutral-500">
            {result.matchedOn === "chapter" ? "Chapter at" : "Mentioned at"} {start}:{" "}
          </span>
          {result.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-3">
          <span className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-neutral-500">
            <ClockIcon size={14} />
            {clipLength(result.clipSeconds)} clip
          </span>
          <Link
            href={result.href}
            onClick={onOpen}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-xs text-[13px] leading-5 font-medium text-primary-500 transition-colors hover:text-primary-600",
              focusRing,
            )}
          >
            <PlayCircleIcon size={16} />
            Watch from {start}
            <span className="sr-only">: {result.lessonTitle}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function LessonCard({ result, onOpen }: CardProps<LessonResult>) {
  const keyPoints = result.keyPoints.slice(0, MAX_KEY_POINTS);
  return (
    <article className={cn(cardClassName, "p-4")}>
      <CourseRow result={result} />
      <h3 className="mt-2 text-[15px] leading-[22px] font-medium text-neutral-900">{result.lessonTitle}</h3>
      <Label result={result} />
      {result.description ? (
        <p className="mt-2 text-[13px] leading-5 text-neutral-700">{result.description}</p>
      ) : null}
      {keyPoints.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-1.5">
          {keyPoints.map((point) => (
            <li key={point} className="flex items-start gap-2 text-[13px] leading-5 text-neutral-700">
              <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-primary-500" />
              {point}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-4 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[13px] leading-5 text-neutral-500">
          <ClockIcon size={14} />
          {formatLength(result.duration)}
        </span>
        <Link
          href={result.href}
          onClick={onOpen}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-xs text-[13px] leading-5 font-medium text-primary-500 transition-colors hover:text-primary-600",
            focusRing,
          )}
        >
          View lesson
          <span className="sr-only">: {result.lessonTitle}</span>
          <ArrowRightIcon size={16} />
        </Link>
      </div>
    </article>
  );
}

/** One search result: a video moment (watch from a second) or a lesson. */
export function SearchResultCard({ result, onOpen }: CardProps<SearchResult>) {
  return result.kind === "video" ? (
    <VideoCard result={result} onOpen={onOpen} />
  ) : (
    <LessonCard result={result} onOpen={onOpen} />
  );
}
