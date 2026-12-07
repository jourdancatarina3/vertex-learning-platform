import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type NavLinkProps = ComponentProps<typeof Link> & {
  /** Current section. The site header decides this from the pathname. */
  active?: boolean;
};

export function NavLink({ active = false, className, ...props }: NavLinkProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-xs text-body font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-400",
        active ? "text-primary-500" : "text-neutral-900 hover:text-primary-500",
        className,
      )}
      {...props}
    />
  );
}
