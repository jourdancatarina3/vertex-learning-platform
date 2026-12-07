import { cn } from "@/lib/cn";
import { cardClassName } from "@/components/ui/card";
import { ExternalLinkIcon, FileTextIcon } from "@/components/ui/icons";

type ResourceCardProps = {
  title: string;
  description: string;
  /** e.g. "PDF". */
  fileType: string;
  /** e.g. "1.2 MB". */
  fileSize?: string;
  href: string;
  className?: string;
};

/** Lesson resource (file or link). Opens in a new tab. */
export function ResourceCard({
  title,
  description,
  fileType,
  fileSize,
  href,
  className,
}: ResourceCardProps) {
  return (
    <article className={cn(cardClassName, className)}>
      <div className="flex gap-4">
        <FileTextIcon size={28} strokeWidth={1.75} className="shrink-0 text-neutral-700" />
        <div className="min-w-0 pt-1">
          <h3 className="text-body leading-[22px] font-medium text-neutral-900">{title}</h3>
          <p className="mt-1 text-small leading-5 text-neutral-500">{description}</p>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-4 pt-2">
        <p className="text-[13px] leading-5 text-neutral-500">
          {fileType}
          {fileSize ? (
            <>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              {fileSize}
            </>
          ) : null}
        </p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xs text-primary-500 transition-colors hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
        >
          <ExternalLinkIcon size={18} />
          <span className="sr-only">Open {title} (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
