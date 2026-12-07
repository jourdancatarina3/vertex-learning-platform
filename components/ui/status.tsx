import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckCircleIcon, LockIcon, PlayCircleIcon, ProgressCircleIcon } from "./icons";

export type Status = "in-progress" | "completed" | "now-playing" | "locked";

const ICON_SIZE = 22;

const statuses: Record<Status, { label: string; icon: ReactNode }> = {
  "in-progress": {
    label: "In Progress",
    icon: <ProgressCircleIcon size={ICON_SIZE} className="shrink-0 text-primary-500" />,
  },
  completed: {
    label: "Completed",
    icon: <CheckCircleIcon size={ICON_SIZE} className="shrink-0 text-success" />,
  },
  "now-playing": {
    label: "Now Playing",
    icon: <PlayCircleIcon variant="filled" size={ICON_SIZE} className="shrink-0 text-primary-500" />,
  },
  locked: {
    label: "Locked",
    icon: <LockIcon size={ICON_SIZE} className="shrink-0 text-neutral-700" />,
  },
};

type StatusIndicatorProps = {
  status: Status;
  /** Overrides the default label ("In Progress", "Completed", …). */
  label?: string;
  className?: string;
};

export function StatusIndicator({ status, label, className }: StatusIndicatorProps) {
  const s = statuses[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[13px] leading-5 font-medium text-neutral-700",
        className,
      )}
    >
      {s.icon}
      {label ?? s.label}
    </span>
  );
}
