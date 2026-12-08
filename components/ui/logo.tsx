import Link from "next/link";
import type { SVGProps } from "react";
import { cn } from "@/lib/cn";

/** Vertex mark: an inverted triangle with a triangular cut-out and a notch in the top edge. */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 33 29"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M0 0H16L15 4.5H9.75L16.5 16.4L23.25 4.5H16.5L17.5 0H33L16.5 29Z" />
    </svg>
  );
}

const sizes = {
  sm: { root: "gap-2", mark: "h-5.5", word: "text-[17px]" },
  /** Site header. */
  md: { root: "gap-2", mark: "h-7.75", word: "text-[24px]" },
  lg: { root: "gap-3.5", mark: "h-11", word: "text-[32px]" },
} as const;

type LogoProps = {
  size?: keyof typeof sizes;
  href?: string;
  className?: string;
};

export function Logo({ size = "sm", href, className }: LogoProps) {
  const s = sizes[size];
  const classes = cn("inline-flex shrink-0 items-center", s.root, className);
  const content = (
    <>
      <LogoMark className={cn("w-auto text-primary-500", s.mark)} />
      <span className={cn("leading-none font-semibold tracking-[-0.02em] text-neutral-900", s.word)}>
        Vertex
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          classes,
          "rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-400",
        )}
      >
        {content}
      </Link>
    );
  }
  return <span className={classes}>{content}</span>;
}
