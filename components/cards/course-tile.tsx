import Image from "next/image";
import Link from "next/link";
import { ClockIcon, FileIcon, SignalIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type CourseTileProps = {
  href: string;
  title: string;
  summary: string;
  icon: { src: string; alt: string };
  level: string;
  /** Already formatted, e.g. "18h 24m". */
  duration: string;
  moduleCount: number;
  className?: string;
};

/** Large vertical course card (home "All Courses", catalog grids). */
export function CourseTile({
  href,
  title,
  summary,
  icon,
  level,
  duration,
  moduleCount,
  className,
}: CourseTileProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex h-full flex-col rounded-lg border border-line bg-white/60 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
        className,
      )}
    >
      <div className="flex flex-1 flex-col px-6.5 pt-8 pb-11.75">
        <Image src={icon.src} alt={icon.alt} width={74} height={74} className="size-18.5 object-cover" />
        <h3 className="mt-6.5 font-display text-[21px] leading-7.5 font-medium text-neutral-900">
          {title}
        </h3>
        <p className="mt-5 text-[14px] leading-6 text-neutral-500">{summary}</p>
      </div>
      <ul className="mx-4.5 flex flex-wrap items-center justify-between gap-x-1 gap-y-1 border-t border-line pt-5.5 pb-8 text-[10px] leading-4 text-neutral-500">
        <li className="flex items-center gap-1.5">
          <SignalIcon size={16} />
          {level}
        </li>
        <li className="flex items-center gap-1.5">
          <ClockIcon size={16} strokeWidth={1.75} />
          {duration}
        </li>
        <li className="flex items-center gap-1.5">
          <FileIcon size={16} strokeWidth={1.75} />
          {moduleCount} {moduleCount === 1 ? "module" : "modules"}
        </li>
      </ul>
    </Link>
  );
}
