import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";

/** Learner-facing shell: hatched gutters around a framed 966px column. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-hatch">
      <div className="mx-auto flex w-full max-w-[966px] flex-1 flex-col bg-canvas min-[966px]:border-x min-[966px]:border-line">
        <SiteHeader />
        {children}
      </div>
    </div>
  );
}
