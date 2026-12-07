import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "video" | "lesson" | "popular";

const variantClasses: Record<BadgeVariant, string> = {
  video: "bg-primary-100 text-primary-600",
  lesson: "bg-indigo-100 text-indigo-600",
  popular: "bg-primary-100 text-primary-600",
};

const defaultLabels: Record<BadgeVariant, string> = {
  video: "Video",
  lesson: "Lesson",
  popular: "Popular",
};

const sizeClasses = {
  /** Inside cards. */
  sm: "h-5 rounded-xs px-2 text-[11px] leading-none tracking-[0.08em]",
  md: "h-6.5 rounded-sm px-2.5 text-small tracking-[0.06em]",
} as const;

type BadgeProps = {
  variant: BadgeVariant;
  size?: keyof typeof sizeClasses;
  children?: ReactNode;
  className?: string;
};

export function Badge({ variant, size = "md", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center font-semibold uppercase",
        sizeClasses[size],
        variantClasses[variant],
        className,
      )}
    >
      {children ?? defaultLabels[variant]}
    </span>
  );
}
