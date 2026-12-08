import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const sizeClasses = {
  sm: "text-body",
  /** Site header. */
  md: "text-[15px] leading-6",
} as const;

type NavLinkProps = ComponentProps<typeof Link> & {
  /** Current section. The site header decides this from the pathname. */
  active?: boolean;
  size?: keyof typeof sizeClasses;
};

export function NavLink({ active = false, size = "sm", className, ...props }: NavLinkProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-400",
        sizeClasses[size],
        active ? "text-primary-500" : "text-neutral-900 hover:text-primary-500",
        className,
      )}
      {...props}
    />
  );
}
