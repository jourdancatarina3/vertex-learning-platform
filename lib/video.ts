/*
 * Lesson video embeds (AGENTS.md §7, §9). Playback stays on the site in the
 * provider's own player. Ids are parsed out of the stored URL and checked
 * before they go into an embed URL; the raw URL never becomes an `src`.
 */

export type VideoSource =
  | { provider: "youtube"; id: string }
  | { provider: "vimeo"; id: string; hash?: string }
  | { provider: "bunny"; libraryId: string; videoId: string };

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const NUMERIC = /^\d+$/;
const VIMEO_HASH = /^[A-Za-z0-9]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function youtubeId(url: URL): string | null {
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  const segments = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined = null;
  if (host === "youtu.be") id = segments[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : ["embed", "shorts", "live", "v"].includes(segments[0] ?? "")
          ? segments[1]
          : null;
  }
  return id && YOUTUBE_ID.test(id) ? id : null;
}

function vimeo(url: URL): VideoSource | null {
  if (!/^(www\.|player\.)?vimeo\.com$/.test(url.hostname)) return null;
  const segments = url.pathname.split("/").filter(Boolean);
  // vimeo.com/<id>[/<hash>] or player.vimeo.com/video/<id>?h=<hash>
  const start = segments[0] === "video" ? 1 : 0;
  const id = segments[start];
  if (!id || !NUMERIC.test(id)) return null;
  const hash = url.searchParams.get("h") ?? segments[start + 1];
  return { provider: "vimeo", id, hash: hash && VIMEO_HASH.test(hash) ? hash : undefined };
}

function bunny(url: URL): VideoSource | null {
  if (!/(^|\.)mediadelivery\.net$/.test(url.hostname)) return null;
  // iframe.mediadelivery.net/embed/<libraryId>/<videoId> (or /play/)
  const [kind, libraryId, videoId] = url.pathname.split("/").filter(Boolean);
  if (kind !== "embed" && kind !== "play") return null;
  if (!libraryId || !NUMERIC.test(libraryId) || !videoId || !UUID.test(videoId)) return null;
  return { provider: "bunny", libraryId, videoId };
}

/** The provider and ids behind a lesson's video URL, or null when it isn't a supported embed. */
export function parseVideoUrl(value: string | null | undefined): VideoSource | null {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const id = youtubeId(url);
  if (id) return { provider: "youtube", id };
  return vimeo(url) ?? bunny(url);
}

/**
 * The `?t=` start second, accepted only as a whole number inside the video.
 * Anything else means "from the start".
 */
export function parseStartSeconds(value: string | string[] | undefined, duration: number): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return 0;
  const seconds = Number(raw);
  return seconds < duration ? seconds : 0;
}

/** Iframe URL for providers played through a plain embed (YouTube uses the IFrame API instead). */
export function embedUrl(source: VideoSource, startSeconds: number): string {
  switch (source.provider) {
    case "youtube": {
      const params = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1" });
      if (startSeconds > 0) params.set("start", String(startSeconds));
      return `https://www.youtube-nocookie.com/embed/${source.id}?${params}`;
    }
    case "vimeo": {
      const params = new URLSearchParams({ autoplay: "1" });
      if (source.hash) params.set("h", source.hash);
      const time = startSeconds > 0 ? `#t=${startSeconds}s` : "";
      return `https://player.vimeo.com/video/${source.id}?${params}${time}`;
    }
    case "bunny": {
      const params = new URLSearchParams({ autoplay: "true" });
      if (startSeconds > 0) params.set("t", String(startSeconds));
      return `https://iframe.mediadelivery.net/embed/${source.libraryId}/${source.videoId}?${params}`;
    }
  }
}
