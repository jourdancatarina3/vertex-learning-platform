"use client";

import posthog from "posthog-js";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type Tab = { id: string; label: string; content: ReactNode };

/**
 * WAI-ARIA tabs (automatic activation): arrow keys, Home and End move between
 * tabs. Panels are rendered on the server and passed in; inactive ones stay in
 * the DOM but hidden.
 */
export function LessonTabs({ tabs, className }: { tabs: Tab[]; className?: string }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const select = (index: number) => {
    const tab = tabs[index];
    if (!tab) return;
    setActive(tab.id);
    tabRefs.current[index]?.focus();
    posthog.capture("lesson_tab_changed", { tab: tab.id });
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  };

  return (
    <div className={className}>
      <div role="tablist" aria-label="Lesson" className="flex gap-9 border-b border-line pl-[18px]">
        {tabs.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                if (!selected) select(index);
              }}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "-mb-px cursor-pointer border-b-2 pt-1 pb-[11px] font-display text-[14px] leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
                selected
                  ? "border-primary-500 font-medium text-primary-500"
                  : "border-transparent text-neutral-700 hover:text-neutral-900",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== active}
          tabIndex={0}
          className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
