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

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-xs border border-neutral-200 bg-neutral-50 px-2 font-sans text-small font-medium text-neutral-700",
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
