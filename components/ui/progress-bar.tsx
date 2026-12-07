import { cn } from "@/lib/cn";

type ProgressBarProps = {
  /** Percentage, 0–100. */
  value: number;
  /** Accessible name for the bar. */
  label?: string;
  /** Show the "35% complete" text next to the bar. */
  showValue?: boolean;
  className?: string;
};

export function ProgressBar({
  value,
  label = "Progress",
  showValue = true,
  className,
}: ProgressBarProps) {
  const percent = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className={cn("flex items-center gap-8", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2.25 min-w-0 flex-1 overflow-hidden rounded-full bg-line/70"
      >
        <div className="h-full rounded-full bg-primary-500" style={{ width: `${percent}%` }} />
      </div>
      {showValue ? (
        <p className="shrink-0 text-[13px] leading-5 text-neutral-500">
          <span className="font-semibold text-neutral-900">{percent}%</span> complete
        </p>
      ) : null}
    </div>
  );
}
