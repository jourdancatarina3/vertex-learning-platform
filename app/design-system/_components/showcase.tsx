import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* Layout pieces used only by the /design-system sheet. */

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("min-w-0 rounded-lg border border-line/60 bg-white/50", className)}
      {...props}
    />
  );
}

export function SectionHeader({
  id,
  number,
  children,
}: {
  id: string;
  number: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="flex items-center gap-6 text-[14px] leading-4 font-semibold tracking-[0.16em] text-neutral-900 uppercase"
    >
      <span className="text-primary-500">{number}</span>
      {children}
    </h2>
  );
}

export function Sublabel({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      className={cn("text-[15px] leading-6 font-medium text-neutral-900", className)}
      {...props}
    />
  );
}

export function SpecList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("text-body leading-[22px] text-neutral-500", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3.5">
          <span aria-hidden="true">•</span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Swatch({
  name,
  hex,
  className,
}: {
  name: string;
  hex: string;
  /** Size + token background class, e.g. "h-17 w-28 bg-primary-500". */
  className: string;
}) {
  return (
    <div>
      <div className={cn("rounded-sm ring-1 ring-neutral-900/5 ring-inset", className)} />
      <p className="mt-2.5 text-[13px] leading-5 text-neutral-700">{name}</p>
      <p className="text-[13px] leading-5 text-neutral-500">{hex}</p>
    </div>
  );
}
