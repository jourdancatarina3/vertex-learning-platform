"use client";

import posthog from "posthog-js";
import { useState } from "react";
import { BookmarkIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Presentational: bookmarks have no backend, so the state resets on reload. */
export function LessonBookmark({ lessonSlug, className }: { lessonSlug: string; className?: string }) {
  const [bookmarked, setBookmarked] = useState(false);
  return (
    <button
      type="button"
      aria-label="Bookmark lesson"
      aria-pressed={bookmarked}
      onClick={() => {
        const next = !bookmarked;
        setBookmarked(next);
        posthog.capture("lesson_bookmark_toggled", { lesson_slug: lessonSlug, bookmarked: next });
      }}
      className={cn(
        "grid h-10 w-[39px] shrink-0 cursor-pointer place-items-center rounded-sm border border-line bg-white/40 text-primary-500 transition-colors hover:border-neutral-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
        className,
      )}
    >
      <BookmarkIcon variant={bookmarked ? "filled" : "outline"} size={18} strokeWidth={1.75} />
    </button>
  );
}
