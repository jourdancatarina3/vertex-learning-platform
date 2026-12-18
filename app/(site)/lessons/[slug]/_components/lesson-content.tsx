import type { ComponentType } from "react";
import {
  CheckCircleIcon,
  ExternalLinkIcon,
  FileTextIcon,
  GithubIcon,
  type IconProps,
  LightbulbIcon,
  LinkIcon,
  PlayCircleIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { LessonDetail } from "@/lib/lessons";

type Resource = LessonDetail["resources"][number];

/** Typed against the schema's list, so a new resource type fails the type check until it has an icon. */
const RESOURCE_ICONS: Record<Resource["type"], { icon: ComponentType<IconProps>; tile: boolean }> = {
  documentation: { icon: FileTextIcon, tile: true },
  article: { icon: FileTextIcon, tile: true },
  pdf: { icon: FileTextIcon, tile: true },
  video: { icon: PlayCircleIcon, tile: true },
  link: { icon: LinkIcon, tile: true },
  repository: { icon: GithubIcon, tile: false },
};

function isWebUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

function ResourceTile({ resource }: { resource: Resource }) {
  const { icon: Icon, tile } = RESOURCE_ICONS[resource.type];
  if (!isWebUrl(resource.url)) return null;
  return (
    <li>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full gap-3 rounded-sm border border-line bg-white/50 py-3 pr-3.5 pl-3 transition-colors hover:border-neutral-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
      >
        <span
          className={cn(
            "grid size-[26px] shrink-0 place-items-center rounded-xs",
            tile ? "bg-primary-100 text-neutral-700" : "text-neutral-900",
          )}
        >
          <Icon size={tile ? 15 : 22} strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1 pt-px">
          <span className="block text-[11px] leading-[15.5px] font-medium text-neutral-900">
            {resource.title}
          </span>
          {resource.description ? (
            <span className="mt-2 block text-[9.5px] leading-4 text-neutral-500">
              {resource.description}
            </span>
          ) : null}
        </span>
        <ExternalLinkIcon
          size={13}
          strokeWidth={1.75}
          className="mt-7 shrink-0 text-neutral-500 transition-colors group-hover:text-primary-500"
        />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </li>
  );
}

type LessonContentProps = {
  intro: string | null;
  keyPoints: string[];
  proTip: string | null;
  resources: Resource[];
};

/** The "Lesson Content" tab: overview, key points, pro tip and resources. */
export function LessonContent({ intro, keyPoints, proTip, resources }: LessonContentProps) {
  return (
    <div className="divide-y divide-line px-0 sm:pr-[21px] sm:pl-[18px]">
      {intro ? (
        <section aria-labelledby="lesson-overview" className="pt-[26px] pb-[20px]">
          <h2
            id="lesson-overview"
            className="font-display text-[17px] leading-6 font-medium text-neutral-900"
          >
            Overview
          </h2>
          <p className="mt-[13px] max-w-[510px] text-[13px] leading-[23px] text-neutral-500">{intro}</p>
        </section>
      ) : null}

      {keyPoints.length > 0 || proTip ? (
        <div className="pt-[23px] pb-[23px]">
          {keyPoints.length > 0 ? (
            <section aria-labelledby="lesson-key-points">
              <h2
                id="lesson-key-points"
                className="text-[13px] leading-5 font-medium text-neutral-900"
              >
                In this lesson you will:
              </h2>
              <ul className="mt-[19px] space-y-[13px]">
                {keyPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-[14px] text-[13px] leading-[19px] text-neutral-700"
                  >
                    <CheckCircleIcon
                      size={18}
                      strokeWidth={1.5}
                      className="mt-px shrink-0 text-primary-500"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {proTip ? (
            <aside
              aria-label="Pro tip"
              className={cn(
                "flex gap-3.5 rounded-sm border border-primary-100 bg-primary-100/60 px-[15px] pt-4 pb-[15px]",
                keyPoints.length > 0 && "mt-[28px]",
              )}
            >
              <LightbulbIcon size={22} strokeWidth={1.5} className="mt-0.5 shrink-0 text-primary-500" />
              <div>
                <p className="font-display text-[13px] leading-5 font-medium text-neutral-900">Pro Tip</p>
                <p className="mt-[5px] max-w-[480px] text-[11.5px] leading-[21px] text-neutral-500">
                  {proTip}
                </p>
              </div>
            </aside>
          ) : null}
        </div>
      ) : null}

      {resources.length > 0 ? (
        <section aria-labelledby="lesson-resources" className="pt-[17px]">
          <h2
            id="lesson-resources"
            className="font-display text-[15px] leading-6 font-medium text-neutral-900"
          >
            Resources
          </h2>
          <ul className="mt-4 grid gap-[11px] sm:grid-cols-2 lg:-mr-[5px] lg:-ml-2.5 lg:grid-cols-3">
            {resources.map((resource) => (
              <ResourceTile key={resource._key} resource={resource} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
