"use client";

import posthog from "posthog-js";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BookmarkIcon } from "@/components/ui/icons";

/** Presentational: bookmarks have no backend, so the state resets on reload. */
export function BookmarkButton({
  className,
  courseSlug,
}: {
  className?: string;
  courseSlug?: string;
}) {
  const [bookmarked, setBookmarked] = useState(false);
  return (
    <Button
      variant="tertiary"
      size="cta"
      aria-pressed={bookmarked}
      onClick={() => {
        const next = !bookmarked;
        setBookmarked(next);
        posthog.capture("course_bookmark_toggled", {
          course_slug: courseSlug,
          bookmarked: next,
        });
      }}
      className={className}
      leadingIcon={
        <BookmarkIcon
          variant={bookmarked ? "filled" : "outline"}
          size={20}
          strokeWidth={1.75}
          className={bookmarked ? "text-primary-500" : undefined}
        />
      }
    >
      Bookmark
    </Button>
  );
}
