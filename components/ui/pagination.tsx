import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

type PageItem = number | "ellipsis";

/**
 * Pages to show: first, last, and the current page with one neighbour each
 * side; gaps of one page are filled, longer gaps become an ellipsis.
 * e.g. page 1 of 8 → 1 2 3 … 8, page 5 of 8 → 1 … 4 5 6 7 8.
 */
export function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3].forEach((p) => pages.add(p));
  if (page >= totalPages - 2) [totalPages - 2, totalPages - 1].forEach((p) => pages.add(p));

  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items: PageItem[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) items.push("ellipsis");
    items.push(p);
  });
  return items;
}

const cell =
  "grid size-8 place-items-center rounded-sm text-body font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

function Arrow({ href, label, children }: { href?: string; label: string; children: ReactNode }) {
  if (!href) {
    return (
      <span aria-disabled="true" className={cn(cell, "text-neutral-300")}>
        <span className="sr-only">{label}</span>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={cn(cell, "text-neutral-700 hover:bg-neutral-100")}>
      {children}
    </Link>
  );
}

type PaginationProps = {
  page: number;
  totalPages: number;
  /** Builds the URL for a page number. */
  hrefFor: (page: number) => string;
  className?: string;
};

export function Pagination({ page, totalPages, hrefFor, className }: PaginationProps) {
  if (totalPages < 1) return null;
  const items = getPageItems(page, totalPages);
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-3", className)}>
      <Arrow href={page > 1 ? hrefFor(page - 1) : undefined} label="Previous page">
        <ChevronLeftIcon size={18} />
      </Arrow>
      <ol className="flex items-center gap-3">
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className={cn(cell, "text-neutral-500")}>
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefFor(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  cell,
                  item === page
                    ? "border border-primary-400 bg-white text-primary-500"
                    : "text-neutral-700 hover:bg-neutral-100",
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ol>
      <Arrow href={page < totalPages ? hrefFor(page + 1) : undefined} label="Next page">
        <ChevronRightIcon size={18} />
      </Arrow>
    </nav>
  );
}
