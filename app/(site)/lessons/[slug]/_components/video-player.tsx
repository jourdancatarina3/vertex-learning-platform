"use client";

import Image from "next/image";
import posthog from "posthog-js";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatTimestamp } from "@/lib/format";
import { embedUrl, type VideoSource } from "@/lib/video";

export type VideoPoster = { src: string; alt: string; lqip?: string; position?: string };

type VideoPlayerProps = {
  source: VideoSource | null;
  startSeconds: number;
  title: string;
  lessonSlug: string;
  poster: VideoPoster | null;
};

const frame = "relative aspect-video w-full overflow-hidden rounded-md bg-black";
const iframeAllow = "autoplay; fullscreen; picture-in-picture; encrypted-media";

/* ---------- YouTube IFrame Player API (loaded once, on the first play click) ---------- */

type YouTubePlayer = {
  getCurrentTime(): number;
  getDuration(): number;
  getIframe(): HTMLIFrameElement;
  destroy(): void;
};

type YouTubeNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      host?: string;
      videoId: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, number>;
      events?: {
        onReady?: (event: { target: YouTubePlayer }) => void;
        onStateChange?: (event: { data: number; target: YouTubePlayer }) => void;
      };
    },
  ) => YouTubePlayer;
  PlayerState: { ENDED: number; PLAYING: number };
};

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youTubeApi: Promise<YouTubeNamespace> | null = null;

function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  youTubeApi ??= new Promise<YouTubeNamespace>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      youTubeApi = null;
      reject(new Error("YouTube IFrame API failed to load"));
    };
    document.head.append(script);
  });
  return youTubeApi;
}

const MILESTONES = [25, 50, 75, 100] as const;

/**
 * The YouTube player, created through the IFrame API so play and watch progress
 * can be measured. It renders into an element it owns, never one React manages.
 * If the API can't load, it falls back to the plain embed.
 */
function YouTubeEmbed({
  id,
  startSeconds,
  title,
  lessonSlug,
}: {
  id: string;
  startSeconds: number;
  title: string;
  lessonSlug: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [apiFailed, setApiFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let player: YouTubePlayer | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    let played = false;
    const reached = new Set<number>();

    const report = (target: YouTubePlayer, ended = false) => {
      const duration = target.getDuration();
      if (!duration) return;
      const position = ended ? duration : target.getCurrentTime();
      const percent = (position / duration) * 100;
      for (const milestone of MILESTONES) {
        // 100% is sent only when the video ends.
        const hit = milestone === 100 ? ended : percent >= milestone;
        if (hit && !reached.has(milestone)) {
          reached.add(milestone);
          posthog.capture("video_progress", {
            lesson_slug: lessonSlug,
            percent: milestone,
            position_seconds: Math.round(position),
          });
        }
      }
    };

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        const host = document.createElement("div");
        container.append(host);
        const iframeTitle = `Lesson video: ${title}`;
        player = new YT.Player(host, {
          host: "https://www.youtube-nocookie.com",
          videoId: id,
          width: "100%",
          height: "100%",
          playerVars: { autoplay: 1, start: startSeconds, rel: 0, playsinline: 1 },
          events: {
            onReady: ({ target }) => {
              target.getIframe().title = iframeTitle;
            },
            onStateChange: ({ data, target }) => {
              clearInterval(timer);
              if (data === YT.PlayerState.PLAYING) {
                if (!played) {
                  played = true;
                  posthog.capture("video_played", {
                    lesson_slug: lessonSlug,
                    provider: "youtube",
                    start_seconds: startSeconds,
                  });
                }
                timer = setInterval(() => report(target), 5000);
              } else if (data === YT.PlayerState.ENDED) {
                report(target, true);
              }
            },
          },
        });
        // The API swaps `host` for its iframe straight away; name it before the player is ready.
        const iframe = container.querySelector("iframe");
        if (iframe) iframe.title = iframeTitle;
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true);
      });

    return () => {
      cancelled = true;
      clearInterval(timer);
      player?.destroy();
      container.replaceChildren();
    };
  }, [id, startSeconds, title, lessonSlug]);

  if (apiFailed) {
    return (
      <iframe
        src={embedUrl({ provider: "youtube", id }, startSeconds)}
        title={`Lesson video: ${title}`}
        allow={iframeAllow}
        allowFullScreen
        className="absolute inset-0 size-full"
      />
    );
  }
  return <div ref={containerRef} className="absolute inset-0 [&_iframe]:size-full" />;
}

/* ---------- Poster (also the static fallback while `?t=` is read) ---------- */

export function VideoPosterFrame({
  poster,
  className,
  children,
}: {
  poster: VideoPoster | null;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn(frame, className)}>
      {poster ? (
        <Image
          src={poster.src}
          alt={poster.alt}
          fill
          priority
          sizes="(min-width: 1024px) 610px, 100vw"
          placeholder={poster.lqip ? "blur" : "empty"}
          blurDataURL={poster.lqip}
          className="object-cover"
          style={poster.position ? { objectPosition: poster.position } : undefined}
        />
      ) : null}
      {children}
    </div>
  );
}

function PlayDisc() {
  return (
    <span className="grid size-16 place-items-center rounded-full bg-primary-500 text-white shadow-lg shadow-black/30 transition-transform group-hover:scale-105 sm:size-18">
      <PlayIcon variant="filled" size={26} className="translate-x-0.5" />
    </span>
  );
}

/** The play disc without behavior, for the Suspense fallback. */
export function StaticPlayOverlay() {
  return (
    <span aria-hidden="true" className="group absolute inset-0 grid place-items-center">
      <PlayDisc />
    </span>
  );
}

/**
 * The lesson poster with a play button. Playing swaps in the provider's own
 * embedded player at `startSeconds`; there is no custom player (AGENTS.md §7).
 */
export function VideoPlayer({ source, startSeconds, title, lessonSlug, poster }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false);

  if (!source) {
    return (
      <VideoPosterFrame poster={poster}>
        <p className="absolute inset-0 grid place-items-center bg-black/50 text-[14px] text-white">
          Video unavailable
        </p>
      </VideoPosterFrame>
    );
  }

  if (playing) {
    return (
      <div className={frame}>
        {source.provider === "youtube" ? (
          <YouTubeEmbed
            id={source.id}
            startSeconds={startSeconds}
            title={title}
            lessonSlug={lessonSlug}
          />
        ) : (
          <iframe
            src={embedUrl(source, startSeconds)}
            title={`Lesson video: ${title}`}
            allow={iframeAllow}
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        )}
      </div>
    );
  }

  return (
    <VideoPosterFrame poster={poster}>
      <button
        type="button"
        onClick={() => {
          setPlaying(true);
          // YouTube reports its own start from the player; other embeds count the click.
          if (source.provider !== "youtube") {
            posthog.capture("video_played", {
              lesson_slug: lessonSlug,
              provider: source.provider,
              start_seconds: startSeconds,
            });
          }
        }}
        className="group absolute inset-0 grid cursor-pointer place-items-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-400"
      >
        <span className="sr-only">
          Play video: {title}
          {startSeconds > 0 ? `, from ${formatTimestamp(startSeconds)}` : null}
        </span>
        <PlayDisc />
      </button>
      {startSeconds > 0 ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-4 rounded-sm bg-black/70 px-2.5 py-1 text-[12.5px] leading-5 font-medium text-white tabular-nums"
        >
          Starts at {formatTimestamp(startSeconds)}
        </span>
      ) : null}
    </VideoPosterFrame>
  );
}
