import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ProgressBar } from "@/components/ui/progress-bar";
import { cn } from "@/lib/cn";
import { FooterBars } from "../../../_components/footer-bars";

type CourseProgressProps = {
  /** 0–100. */
  percent: number;
  ctaLabel: string;
  /** The lesson to start or resume; no href disables the button. */
  ctaHref?: string;
  className?: string;
};

/** The learner's progress strip, sitting over the decorative bars at the bottom of the frame. */
export function CourseProgress({ percent, ctaLabel, ctaHref, className }: CourseProgressProps) {
  const rounded = Math.round(Math.min(100, Math.max(0, percent)));
  return (
    <section aria-label="Your progress" className={cn("relative pt-7", className)}>
      <div className="absolute inset-x-0 bottom-0">
        <FooterBars />
      </div>
      <div className="relative mx-5 mb-1.5 flex flex-col gap-4 rounded-md border border-line bg-canvas py-3.5 pr-5 pl-5.5 sm:mr-[46px] sm:ml-[36px] sm:flex-row sm:items-center sm:gap-5.5 sm:py-3.75">
        <div className="flex items-center gap-11 sm:contents">
          <p className="shrink-0 sm:w-[112px]">
            <span className="block text-[12px] leading-5 text-neutral-500">Your Progress</span>
            <span className="mt-1 block text-[13.5px] leading-6 text-neutral-900">
              {rounded}% complete
            </span>
          </p>
          <ProgressBar
            value={rounded}
            label="Course progress"
            showValue={false}
            className="flex-1 sm:max-w-[280px]"
          />
        </div>
        <Button
          href={ctaHref ?? ""}
          disabled={!ctaHref}
          size="cta"
          className="shadow-md shadow-primary-500/25 max-sm:w-full sm:ml-auto"
          trailingIcon={<ArrowRightIcon size={20} strokeWidth={1.75} />}
        >
          {ctaLabel}
        </Button>
      </div>
    </section>
  );
}
