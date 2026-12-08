/*
 * Course summaries for the catalog surfaces (home "All Courses").
 *
 * Placeholder data until Sanity is wired: the shape follows the course model
 * in AGENTS.md §8, so only `getCourses()` changes to a GROQ fetch later
 * (icon → image URL, moduleCount → count(modules), duration → sum of lessons).
 */

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type CourseSummary = {
  slug: string;
  title: string;
  summary: string;
  icon: { src: string; alt: string };
  level: CourseLevel;
  durationMinutes: number;
  moduleCount: number;
};

const courses: CourseSummary[] = [
  {
    slug: "nextjs-for-production",
    title: "Next.js for Production",
    summary: "Build scalable, high-performance web applications with Next.js.",
    icon: { src: "/courses/nextjs.svg", alt: "Next.js icon" },
    level: "Intermediate",
    durationMinutes: 18 * 60 + 24,
    moduleCount: 12,
  },
  {
    slug: "docker-essentials",
    title: "Docker Essentials",
    summary: "Containerize applications and streamline your development workflow.",
    icon: { src: "/courses/docker.svg", alt: "Docker icon" },
    level: "Beginner",
    durationMinutes: 10 * 60 + 12,
    moduleCount: 8,
  },
  {
    slug: "typescript-deep-dive",
    title: "TypeScript Deep Dive",
    summary: "Go beyond the basics and write safer, more expressive code.",
    icon: { src: "/courses/typescript.svg", alt: "TypeScript icon" },
    level: "Intermediate",
    durationMinutes: 14 * 60 + 36,
    moduleCount: 10,
  },
];

export async function getCourses(): Promise<CourseSummary[]> {
  return courses;
}

/** 1104 → "18h 24m", 45 → "45m", 120 → "2h". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
