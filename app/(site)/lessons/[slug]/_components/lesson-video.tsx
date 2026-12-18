import { parseStartSeconds, type VideoSource } from "@/lib/video";
import { VideoPlayer, type VideoPoster } from "./video-player";

type LessonVideoProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  source: VideoSource | null;
  /** Lesson length in seconds; bounds `?t=`. */
  duration: number;
  title: string;
  lessonSlug: string;
  poster: VideoPoster | null;
};

/**
 * Reads `?t=<seconds>` (search results deep-link to a moment) and renders the
 * player. Rendered inside <Suspense> so the rest of the lesson page stays in
 * the static shell.
 */
export async function LessonVideo({ searchParams, duration, ...props }: LessonVideoProps) {
  const { t } = await searchParams;
  const startSeconds = parseStartSeconds(t, duration);
  // Keyed so another lesson or start time shows its poster again instead of carrying over the playing state.
  return <VideoPlayer key={`${props.lessonSlug}@${startSeconds}`} {...props} startSeconds={startSeconds} />;
}
