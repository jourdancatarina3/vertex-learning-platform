import {
  BarChartIcon,
  BookmarkIcon,
  CodeIcon,
  EyeIcon,
  FileTextIcon,
  FolderIcon,
  GaugeIcon,
  LayersIcon,
  LayoutGridIcon,
  LockIcon,
  PlayCircleIcon,
  PuzzleIcon,
  RocketIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  TargetIcon,
  WorkflowIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { CourseDetail } from "@/lib/courses";

type Outcome = CourseDetail["learningOutcomes"][number];

/** Every key in the Studio's outcome icon list; a new key fails the type check until mapped. */
const outcomeIcons: Record<Outcome["icon"], typeof TargetIcon> = {
  target: TargetIcon,
  layout: LayoutGridIcon,
  chart: BarChartIcon,
  play: PlayCircleIcon,
  file: FileTextIcon,
  bookmark: BookmarkIcon,
  star: StarIcon,
  lock: LockIcon,
  eye: EyeIcon,
  folder: FolderIcon,
  layers: LayersIcon,
  workflow: WorkflowIcon,
  gauge: GaugeIcon,
  rocket: RocketIcon,
  sparkles: SparklesIcon,
  shield: ShieldIcon,
  puzzle: PuzzleIcon,
  code: CodeIcon,
};

export function LearningOutcomes({
  outcomes,
  className,
}: {
  outcomes: Outcome[];
  className?: string;
}) {
  return (
    <section
      aria-labelledby="what-youll-learn"
      className={cn(
        "rounded-lg border border-line bg-white/40 px-4 pt-6 pb-4 sm:px-7 sm:pt-[29px] sm:pb-[22px]",
        className,
      )}
    >
      <h2
        id="what-youll-learn"
        className="px-0.5 font-display text-[20.5px] leading-8 font-medium text-neutral-900"
      >
        What you’ll learn
      </h2>
      <ul className="mt-[13px] grid gap-x-6 gap-y-5 lg:grid-cols-2">
        {outcomes.map((outcome) => {
          const Icon = outcomeIcons[outcome.icon] ?? TargetIcon;
          return (
            <li
              key={outcome._key}
              className="flex h-full gap-5 rounded-md border border-line bg-white/50 px-5 pt-7 pb-6 sm:gap-8.5 sm:pr-6 sm:pl-7"
            >
              <Icon size={52} strokeWidth={1.25} className="-mt-2 shrink-0 text-primary-500 max-sm:size-10" />
              <div className="min-w-0">
                <h3 className="font-display text-[17px] leading-7 font-medium text-neutral-900">
                  {outcome.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[25px] text-neutral-500">
                  {outcome.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
