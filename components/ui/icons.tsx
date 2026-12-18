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

/* Course page glyphs: student count and learning-outcome icons. */

export const UsersIcon = createIcon("UsersIcon", {
  outline: (
    <>
      <circle cx="9" cy="7" r="4" />
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    </>
  ),
});

/** Three stacked diamonds. */
export const LayersIcon = createIcon("LayersIcon", {
  outline: (
    <>
      <path d="m12 3 9.5 5-9.5 5-9.5-5Z" />
      <path d="m2.5 12.5 9.5 5 9.5-5" />
      <path d="m2.5 17 9.5 5 9.5-5" />
    </>
  ),
});

/** Two boxes joined by an elbow connector. */
export const WorkflowIcon = createIcon("WorkflowIcon", {
  outline: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
      <path d="M7 11v4a2 2 0 0 0 2 2h4" />
    </>
  ),
});

/** Speedometer: an open dial with a needle. */
export const GaugeIcon = createIcon("GaugeIcon", {
  outline: (
    <>
      <path d="M5.64 18.36a9 9 0 1 1 12.72 0" />
      <path d="m12 14 3.5-4.5" />
      <circle cx="12" cy="14" r="1.5" />
      <path d="M12 5v1.5" />
      <path d="M5.5 11.5H7" />
      <path d="M17 11.5h1.5" />
    </>
  ),
});

export const RocketIcon = createIcon("RocketIcon", {
  outline: (
    <>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </>
  ),
});

export const SparklesIcon = createIcon("SparklesIcon", {
  outline: (
    <>
      <path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.13 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0Z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
    </>
  ),
});

export const ShieldIcon = createIcon("ShieldIcon", {
  outline: (
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z" />
  ),
});

export const PuzzleIcon = createIcon("PuzzleIcon", {
  outline: (
    <path d="M19.44 7.85c-.05.32.06.65.29.88l1.57 1.57c.94.94.94 2.47 0 3.41l-1.61 1.61a.98.98 0 0 1-.84.28c-.47-.07-.8-.48-.97-.93a2.5 2.5 0 1 0-3.21 3.21c.45.17.86.5.93.97a.98.98 0 0 1-.28.84l-1.61 1.61c-.94.94-2.47.94-3.41 0l-1.57-1.57a1.03 1.03 0 0 0-.88-.29c-.49.07-.84.5-1.02.97a2.5 2.5 0 1 1-3.24-3.24c.46-.18.89-.53.97-1.02a1.03 1.03 0 0 0-.29-.88l-1.57-1.57c-.94-.94-.94-2.47 0-3.41L4.23 8.77c.24-.24.58-.35.92-.3.51.08.88.53 1.07 1.01a2.5 2.5 0 1 0 3.26-3.26c-.48-.2-.93-.56-1.01-1.07-.05-.34.06-.68.3-.92L10.3 2.7c.94-.94 2.47-.94 3.41 0l1.57 1.57c.23.23.56.34.88.29.49-.07.84-.5 1.02-.97a2.5 2.5 0 1 1 3.24 3.24c-.46.18-.89.53-.97 1.02Z" />
  ),
});

export const CodeIcon = createIcon("CodeIcon", {
  outline: (
    <>
      <path d="m16 18 6-6-6-6" />
      <path d="m8 6-6 6 6 6" />
    </>
  ),
});

export const ArrowLeftIcon = createIcon("ArrowLeftIcon", {
  outline: (
    <>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
});

/** Solid play triangle (inside the "Now playing" disc and the video poster). */
export const PlayIcon = createIcon("PlayIcon", {
  outline: <path d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />,
  filled: (
    <path
      {...solid}
      d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z"
    />
  ),
});

/** Pro tip. */
export const LightbulbIcon = createIcon("LightbulbIcon", {
  outline: (
    <>
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2V1" />
      <path d="m4.2 4.2-.7-.7" />
      <path d="m19.8 4.2.7-.7" />
    </>
  ),
});

/** Repository resources. The GitHub mark, solid in both variants. */
export const GithubIcon = createIcon("GithubIcon", {
  outline: (
    <path
      {...solid}
      d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.8c-2.92.64-3.54-1.4-3.54-1.4-.48-1.22-1.17-1.54-1.17-1.54-.95-.65.08-.64.08-.64 1.05.08 1.6 1.08 1.6 1.08.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.66-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.15.41-2.08 1.08-2.82-.1-.26-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10 10 0 0 1 5.25 0c2-1.36 2.88-1.08 2.88-1.08.58 1.45.21 2.52.1 2.78.68.74 1.09 1.67 1.09 2.82 0 4.02-2.46 4.9-4.8 5.16.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z"
    />
  ),
});

/** Plain link resources. */
export const LinkIcon = createIcon("LinkIcon", {
  outline: (
    <>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </>
  ),
});
