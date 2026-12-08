import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SearchIcon } from "./icons";

/*
 * Field spec: height 44px, radius 12px, border 1px #E2E8F0 (neutral-200),
 * padding 0 16px, focus border #FB923C (primary-400).
 */
export const fieldClassName =
  "h-11 rounded-md border border-neutral-200 bg-white text-body text-neutral-900 transition-colors";

type InputProps = ComponentProps<"input"> & {
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
  /** Applied to the field wrapper; other props go to the <input>. */
  className?: string;
};

export function Input({ leadingIcon, trailing, className, ...props }: InputProps) {
  return (
    <div
      className={cn(
        fieldClassName,
        "flex items-center gap-3 px-4 focus-within:border-primary-400",
        className,
      )}
    >
      {leadingIcon}
      <input
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-500 [&::-webkit-search-cancel-button]:appearance-none"
        {...props}
      />
      {trailing}
    </div>
  );
}

const kbdSizeClasses = {
  sm: "h-6 gap-1 rounded-xs border-neutral-200 bg-neutral-50 px-2 text-small",
  /** Hero search. */
  lg: "h-11 min-w-16 justify-center gap-1.5 rounded-sm border-line bg-white/60 px-3 text-[16px] leading-none",
} as const;

export function Kbd({
  size = "sm",
  className,
  ...props
}: ComponentProps<"kbd"> & { size?: keyof typeof kbdSizeClasses }) {
  return (
    <kbd
      className={cn(
        "inline-flex shrink-0 items-center border font-sans font-medium text-neutral-700",
        kbdSizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}

/** Search field with the ⌘K hint. The shortcut itself is not wired here. */
export function SearchInput({
  placeholder = "Search anything...",
  shortcut = "⌘ K",
  ...props
}: Omit<InputProps, "leadingIcon" | "trailing"> & { shortcut?: string | null }) {
  return (
    <Input
      type="search"
      placeholder={placeholder}
      leadingIcon={<SearchIcon size={20} className="shrink-0 text-neutral-700" />}
      trailing={shortcut ? <Kbd>{shortcut}</Kbd> : null}
      {...props}
    />
  );
}
