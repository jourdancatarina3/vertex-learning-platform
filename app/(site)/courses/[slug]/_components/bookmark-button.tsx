"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BookmarkIcon } from "@/components/ui/icons";

/** Presentational: bookmarks have no backend, so the state resets on reload. */
export function BookmarkButton({ className }: { className?: string }) {
  const [bookmarked, setBookmarked] = useState(false);
  return (
    <Button
      variant="tertiary"
      size="cta"
      aria-pressed={bookmarked}
      onClick={() => setBookmarked((value) => !value)}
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
