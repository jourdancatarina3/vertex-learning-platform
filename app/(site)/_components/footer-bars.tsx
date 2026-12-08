import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/*
 * Decorative bars along the bottom of the frame (home mockup). Positions are
 * measured from the mockup: left/width in % of the frame, height in px.
 * Each bar fades in from its top; the three tallest also fade out at the base.
 */

const tint = (alpha: number) =>
  `color-mix(in oklab, var(--color-primary-500) ${alpha}%, transparent)`;

const profiles = {
  solid: `linear-gradient(to bottom, ${tint(0)} 0px, ${tint(17)} 10px, ${tint(38)} 30px, ${tint(54)} 60px, ${tint(46)} 100%)`,
  fade: `linear-gradient(to bottom, ${tint(0)} 0px, ${tint(12)} 10px, ${tint(28)} 30px, ${tint(42)} 60px, ${tint(32)} 72%, ${tint(0)} 100%)`,
  faint: `linear-gradient(to bottom, ${tint(0)} 0px, ${tint(10)} 12px, ${tint(18)} 30px, ${tint(16)} 100%)`,
} as const;

const bars: { left: number; width: number; height: number; profile: keyof typeof profiles }[] = [
  { left: 0, width: 7.47, height: 87, profile: "solid" },
  { left: 7.47, width: 6.12, height: 119, profile: "solid" },
  { left: 13.59, width: 4.25, height: 151, profile: "solid" },
  { left: 17.84, width: 6.02, height: 183, profile: "fade" },
  { left: 23.86, width: 9.34, height: 133, profile: "solid" },
  { left: 33.2, width: 5.19, height: 97, profile: "solid" },
  { left: 49.17, width: 2.9, height: 63, profile: "faint" },
  { left: 52.07, width: 8.82, height: 83, profile: "solid" },
  { left: 60.89, width: 8.2, height: 113, profile: "solid" },
  { left: 69.09, width: 5.19, height: 151, profile: "solid" },
  { left: 74.28, width: 6.53, height: 184, profile: "fade" },
  { left: 80.81, width: 5.08, height: 93, profile: "solid" },
  { left: 85.89, width: 3.94, height: 132, profile: "solid" },
  { left: 89.83, width: 10.17, height: 169, profile: "fade" },
];

export function FooterBars({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative h-[186px] shrink-0 overflow-hidden", className)}>
      {bars.map((bar) => {
        const style: CSSProperties = {
          left: `${bar.left}%`,
          width: `${bar.width}%`,
          height: bar.height,
          backgroundImage: profiles[bar.profile],
        };
        return <span key={bar.left} className="absolute bottom-0" style={style} />;
      })}
    </div>
  );
}
