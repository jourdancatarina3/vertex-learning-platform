import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "./icons";
import { fieldClassName } from "./input";

type SelectProps = ComponentProps<"select"> & {
  /** Applied to the wrapper; other props go to the native <select>. */
  className?: string;
};

/** Native select styled as a Vertex field. */
export function Select({ className, children, ...props }: SelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        className={cn(
          fieldClassName,
          "w-full cursor-pointer appearance-none pr-11 pl-4 font-medium outline-none focus:border-primary-400",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon
        size={18}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-neutral-700"
      />
    </div>
  );
}
