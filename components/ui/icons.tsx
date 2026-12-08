import type { ReactNode, SVGProps } from "react";

/*
 * Vertex icon set. Spec: 24×24 grid, 2px stroke (outline), rounded caps and
 * joins. Filled variants are solid shapes; details are cut out with even-odd
 * paths so they show the surface behind the icon.
 */

export type IconVariant = "outline" | "filled";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  variant?: IconVariant;
  size?: number | string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
};

type IconDefinition = {
  outline: ReactNode;
  filled?: ReactNode;
  /** Stroke width for the filled variant of stroke-only glyphs (search, chevrons). */
  filledStrokeWidth?: number;
};

function createIcon(displayName: string, definition: IconDefinition) {
  function Icon({ variant = "outline", size = 24, title, ...props }: IconProps) {
    const filled = variant === "filled";
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={filled ? (definition.filledStrokeWidth ?? 2) : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={title ? undefined : true}
        role={title ? "img" : undefined}
        focusable="false"
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {filled ? (definition.filled ?? definition.outline) : definition.outline}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

const solid = { fill: "currentColor", stroke: "none", fillRule: "evenodd" } as const;

/* Sheet icon row: bell, search, play, document, bookmark, level, clock, user, chevron. */

export const BellIcon = createIcon("BellIcon", {
  outline: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </>
  ),
  filled: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9Z" fill="currentColor" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </>
  ),
});

export const SearchIcon = createIcon("SearchIcon", {
  outline: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  filledStrokeWidth: 3,
});

export const PlayCircleIcon = createIcon("PlayCircleIcon", {
  outline: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M10 8.5v7l5.5-3.5Z" />
    </>
  ),
  filled: (
    <path
      {...solid}
      d="M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22ZM9.75 7.6v8.8L16.6 12Z"
    />
  ),
});

export const FileTextIcon = createIcon("FileTextIcon", {
  outline: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </>
  ),
  filled: (
    <path
      {...solid}
      d="M15.4 1H6a3 3 0 0 0-3 3v16a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V6.6a1 1 0 0 0-.3-.7l-4.6-4.6a1 1 0 0 0-.7-.3ZM8 8.25h2.5v1.5H8ZM8 12.25h8v1.5H8ZM8 16.25h8v1.5H8Z"
    />
  ),
});

export const BookmarkIcon = createIcon("BookmarkIcon", {
  outline: <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />,
  filled: (
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" fill="currentColor" />
  ),
});

/** Level / difficulty bars. */
export const BarChartIcon = createIcon("BarChartIcon", {
  outline: (
    <>
      <rect x="3" y="14" width="4" height="7" rx="1" />
      <rect x="10" y="9" width="4" height="12" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </>
  ),
  filled: (
    <>
      <rect x="3" y="14" width="4" height="7" rx="1" fill="currentColor" />
      <rect x="10" y="9" width="4" height="12" rx="1" fill="currentColor" />
      <rect x="17" y="3" width="4" height="18" rx="1" fill="currentColor" />
    </>
  ),
});

export const ClockIcon = createIcon("ClockIcon", {
  outline: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  filled: (
    <path
      {...solid}
      d="M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22ZM11 7a1 1 0 0 1 2 0v4.38l3.45 1.72a1 1 0 0 1-.9 1.8l-4-2A1 1 0 0 1 11 12Z"
    />
  ),
});

export const UserIcon = createIcon("UserIcon", {
  outline: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    </>
  ),
  filled: (
    <>
      <circle cx="12" cy="7" r="4" fill="currentColor" />
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2Z" fill="currentColor" />
    </>
  ),
});

export const ChevronRightIcon = createIcon("ChevronRightIcon", {
  outline: <path d="m9 18 6-6-6-6" />,
  filledStrokeWidth: 2.75,
});

/* Supporting icons used by the components. */

export const ChevronLeftIcon = createIcon("ChevronLeftIcon", {
  outline: <path d="m15 18-6-6 6-6" />,
  filledStrokeWidth: 2.75,
});

export const ChevronDownIcon = createIcon("ChevronDownIcon", {
  outline: <path d="m6 9 6 6 6-6" />,
  filledStrokeWidth: 2.75,
});

export const ExternalLinkIcon = createIcon("ExternalLinkIcon", {
  outline: (
    <>
      <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
      <path d="m21 3-9 9" />
      <path d="M15 3h6v6" />
    </>
  ),
});

export const FolderIcon = createIcon("FolderIcon", {
  outline: (
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  ),
});

export const LockIcon = createIcon("LockIcon", {
  outline: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <path d="M12 15v2" />
    </>
  ),
});

export const CheckCircleIcon = createIcon("CheckCircleIcon", {
  outline: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m8.5 12 2.5 2.5 5-5" />
    </>
  ),
});

/** Partial ring used for the "In Progress" status. */
export const ProgressCircleIcon = createIcon("ProgressCircleIcon", {
  outline: <path d="M21 12a9 9 0 1 1-6.22-8.56" />,
});

export const EyeIcon = createIcon("EyeIcon", {
  outline: (
    <>
      <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="0.75" fill="currentColor" />
    </>
  ),
});

export const LayoutGridIcon = createIcon("LayoutGridIcon", {
  outline: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </>
  ),
});

export const TargetIcon = createIcon("TargetIcon", {
  outline: (
    <>
      <circle cx="11" cy="13" r="8.5" />
      <circle cx="11" cy="13" r="4.5" />
      <path d="M11 13 18 6" />
      <path d="M18 6V2.5M18 6h3.5" />
    </>
  ),
});

export const AccessibilityIcon = createIcon("AccessibilityIcon", {
  outline: (
    <>
      <circle cx="12" cy="4.5" r="1.5" />
      <path d="m9 21 3-7 3 7" />
      <path d="m5 8 7 2 7-2" />
      <path d="M12 10v4" />
    </>
  ),
});

/* Home page glyphs. */

export const ArrowRightIcon = createIcon("ArrowRightIcon", {
  outline: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
});

export const StarIcon = createIcon("StarIcon", {
  outline: (
    <path d="M11.53 2.95a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.67a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 10.45a.53.53 0 0 1 .29-.9l5.17-.76a2.12 2.12 0 0 0 1.6-1.16Z" />
  ),
});

/** Plain page with a folded corner (module count). */
export const FileIcon = createIcon("FileIcon", {
  outline: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </>
  ),
});

/** Four rising bars (course level). */
export const SignalIcon = createIcon("SignalIcon", {
  outline: (
    <>
      <path d="M4 20v-.01" />
      <path d="M9 20v-4" />
      <path d="M14 20v-9" />
      <path d="M19 20V5" />
    </>
  ),
});
