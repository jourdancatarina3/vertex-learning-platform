"use client";

import posthog from "posthog-js";
import { useEffect } from "react";

type LessonViewTrackerProps = {
  lessonSlug: string;
  courseSlug: string | null;
  lessonNumber: string | null;
  freePreview: boolean;
};

/** Captures `lesson_viewed` once per lesson shown (including client navigations between lessons). */
export function LessonViewTracker({
  lessonSlug,
  courseSlug,
  lessonNumber,
  freePreview,
}: LessonViewTrackerProps) {
  useEffect(() => {
    posthog.capture("lesson_viewed", {
      lesson_slug: lessonSlug,
      course_slug: courseSlug,
      lesson_number: lessonNumber,
      free_preview: freePreview,
    });
  }, [lessonSlug, courseSlug, lessonNumber, freePreview]);
  return null;
}
