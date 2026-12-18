/** 1104 → "18h 24m", 45 → "45m", 120 → "2h". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** 765 → "12:45", 3725 → "1:02:05". For video lengths and start times. */
export function formatTimestamp(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** 940 → "940", 2100 → "2.1k", 18240 → "18.2k", 1250000 → "1.3M". For display counts. */
export function formatCount(n: number): string {
  const compact = (value: number, suffix: string) =>
    `${Number(value.toFixed(1)).toString()}${suffix}`;
  if (n >= 999_950) return compact(n / 1_000_000, "M");
  if (n >= 1000) return compact(n / 1000, "k");
  return String(n);
}

/** A video length in seconds as whole minutes: 350 → "6m", 5280 → "1h 28m". Never below "1m". */
export function formatLength(seconds: number): string {
  return formatDuration(Math.max(1, Math.round(seconds / 60)));
}
