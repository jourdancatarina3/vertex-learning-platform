import "server-only";

/*
 * Per-IP limits on paid search calls, checked before any MCP or OpenAI work.
 *
 * In-memory: each server instance counts on its own, and counts reset on
 * restart. That bounds abuse on a single instance (local, one container); a
 * multi-instance deploy needs a shared store such as Upstash Redis instead.
 */

const WINDOWS = [
  { limit: 8, ms: 60_000 }, // 8 per minute
  { limit: 60, ms: 24 * 60 * 60_000 }, // 60 per day
] as const;

const LONGEST_WINDOW_MS = Math.max(...WINDOWS.map((window) => window.ms));
const MAX_TRACKED_CLIENTS = 10_000;

/** Request timestamps per client, newest last. */
const hits = new Map<string, number[]>();

/** The client's IP as the proxy reports it. Used only as a counter key; never logged. */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

function prune(now: number) {
  for (const [key, times] of hits) {
    if (times[times.length - 1] <= now - LONGEST_WINDOW_MS) hits.delete(key);
  }
  // Still too many clients: drop the oldest entries (Map keeps insertion order).
  for (const key of hits.keys()) {
    if (hits.size <= MAX_TRACKED_CLIENTS) break;
    hits.delete(key);
  }
}

/**
 * Records one search for `key` if it is within every window. Returns how many
 * seconds to wait when it isn't (the request is then not counted).
 */
export function takeSearchToken(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  const times = (hits.get(key) ?? []).filter((time) => time > now - LONGEST_WINDOW_MS);

  for (const window of WINDOWS) {
    const inWindow = times.filter((time) => time > now - window.ms);
    if (inWindow.length >= window.limit) {
      const retryAfter = Math.max(1, Math.ceil((inWindow[0] + window.ms - now) / 1000));
      return { ok: false, retryAfter };
    }
  }

  times.push(now);
  hits.delete(key);
  hits.set(key, times);
  if (hits.size > MAX_TRACKED_CLIENTS) prune(now);
  return { ok: true };
}
