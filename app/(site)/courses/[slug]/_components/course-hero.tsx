import Image from "next/image";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, ClockIcon, FileIcon, SignalIcon, UsersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { CourseDetail } from "@/lib/courses";
import { formatCount } from "@/lib/format";
import { BookmarkButton } from "./bookmark-button";

type CourseHeroProps = {
  course: CourseDetail;
  /** Already formatted, e.g. "18h 24m". */
  duration: string;
  /** No href when the course has no lessons yet. */
  cta: { label: string; href?: string };
  className?: string;
};

/** The cover image, or the course icon for courses without one. */
function heroImage(course: CourseDetail) {
  const cover = course.coverImage;
  if (cover?.asset?.url) {
    const hotspot = cover.hotspot;
    return {
      src: cover.asset.url,
      alt: cover.alt,
      lqip: cover.asset.metadata?.lqip ?? undefined,
      // The CDN pattern rejects image-builder query strings, so the hotspot becomes object-position.
      position: hotspot ? `${hotspot.x * 100}% ${hotspot.y * 100}%` : undefined,
    };
  }
  if (course.icon.src) {
    return { src: course.icon.src, alt: course.icon.alt, lqip: undefined, position: undefined };
  }
  return null;
}

function MetaItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 whitespace-nowrap">
      {icon}
      {children}
    </li>
  );
}

export function CourseHero({ course, duration, cta, className }: CourseHeroProps) {
  const image = heroImage(course);
  const iconProps = { size: 18, strokeWidth: 1.5, className: "shrink-0 text-neutral-700" };

  return (
    <section
      aria-labelledby="course-title"
      className={cn("flex flex-col gap-8 md:flex-row md:items-start md:gap-[60px]", className)}
    >
      <div className="relative aspect-[4/3] max-h-[420px] w-full shrink-0 overflow-hidden rounded-md bg-neutral-900 md:aspect-auto md:h-[326px] md:w-[279px]">
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 768px) 279px, 100vw"
            placeholder={image.lqip ? "blur" : "empty"}
            blurDataURL={image.lqip}
            className="object-cover"
            style={image.position ? { objectPosition: image.position } : undefined}
          />
        ) : null}
      </div>

      <div className="min-w-0">
        {course.isPopular ? <Badge variant="popular">Popular</Badge> : null}
        <h1
          id="course-title"
          className={cn(
            "font-display text-[34px] leading-[42px] font-medium text-neutral-900 sm:text-[40px] sm:leading-[48px] md:text-[45px] md:leading-[56px]",
            course.isPopular ? "mt-4.75" : null,
          )}
        >
          {course.title}
        </h1>
        <p className="mt-4 max-w-[395px] text-[16px] leading-7 text-neutral-500 md:text-[16.5px] md:leading-[31px]">
          {course.summary}
        </p>

        <ul className="mt-7.5 flex flex-wrap items-center gap-x-9 gap-y-3 text-[12px] leading-5 text-neutral-500">
          <MetaItem icon={<SignalIcon {...iconProps} />}>{course.level}</MetaItem>
          <MetaItem icon={<ClockIcon {...iconProps} />}>{duration}</MetaItem>
          <MetaItem icon={<FileIcon {...iconProps} />}>
            {course.moduleCount} {course.moduleCount === 1 ? "module" : "modules"}
          </MetaItem>
          {course.studentCount != null ? (
            <MetaItem icon={<UsersIcon {...iconProps} />}>
              {formatCount(course.studentCount)}{" "}
              {course.studentCount === 1 ? "student" : "students"}
            </MetaItem>
          ) : null}
        </ul>

        <div className="mt-7.5 flex flex-wrap gap-4.5">
          <Button
            href={cta.href ?? ""}
            disabled={!cta.href}
            size="cta"
            className="shadow-md shadow-primary-500/25 max-[400px]:w-full"
            trailingIcon={<ArrowRightIcon size={20} strokeWidth={1.75} />}
          >
            {cta.label}
          </Button>
          <BookmarkButton className="max-[400px]:w-full" />
        </div>
      </div>
    </section>
  );
}
