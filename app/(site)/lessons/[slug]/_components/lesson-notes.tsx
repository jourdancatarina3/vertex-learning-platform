import { PortableText, type PortableTextComponents } from "next-sanity";
import type { LessonDetail } from "@/lib/lessons";

/** Only the schema's link schemes render as links (re-checked here; imports bypass Studio validation). */
function safeHref(href: unknown): string | null {
  return typeof href === "string" && /^(https?:|mailto:)/i.test(href) ? href : null;
}

/* Headings are demoted one level: the page's <h1> is the lesson title. */
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="mt-3 text-[13px] leading-[23px] text-neutral-500 first:mt-0">{children}</p>
    ),
    h2: ({ children }) => (
      <h2 className="mt-6 font-display text-[17px] leading-6 font-medium text-neutral-900 first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-5 text-[14px] leading-5 font-medium text-neutral-900 first:mt-0">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-4 border-l-2 border-primary-300 pl-4 text-[13px] leading-[23px] text-neutral-700 italic">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13px] leading-[21px] text-neutral-700 marker:text-primary-500">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[13px] leading-[21px] text-neutral-700 marker:text-neutral-500">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-neutral-900">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    code: ({ children }) => (
      <code className="rounded-xs bg-neutral-100 px-1 py-px font-mono text-[12px] text-neutral-900">
        {children}
      </code>
    ),
    link: ({ children, value }) => {
      const href = safeHref(value?.href);
      if (!href) return <>{children}</>;
      const external = !href.startsWith("mailto:");
      return (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="text-primary-500 underline underline-offset-2 hover:text-primary-600"
        >
          {children}
        </a>
      );
    },
  },
};

/** The "Notes" tab: the lesson's Portable Text notes, read-only. */
export function LessonNotes({ notes }: { notes: LessonDetail["notes"] }) {
  return (
    <div className="pt-[29px] pb-4 sm:pr-[21px] sm:pl-[18px]">
      {notes && notes.length > 0 ? (
        <div className="max-w-[560px]">
          <PortableText value={notes} components={components} />
        </div>
      ) : (
        <p className="text-[13px] leading-[23px] text-neutral-500">No notes for this lesson yet.</p>
      )}
    </div>
  );
}
