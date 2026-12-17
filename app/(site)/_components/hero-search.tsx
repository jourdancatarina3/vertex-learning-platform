"use client";

import Form from "next/form";
import posthog from "posthog-js";
import { useEffect, useRef } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/input";
import { cn } from "@/lib/cn";

/** Hero search box. Submits GET /search?q=…; ⌘K / Ctrl+K focuses it. */
export function HeroSearch({ className }: { className?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Form
      action="/search"
      role="search"
      onSubmit={() => {
        posthog.capture("search_submitted", {
          query_length: inputRef.current?.value.trim().length ?? 0,
        });
      }}
      className={cn(
        "flex h-16 items-center gap-3 rounded-lg border border-line bg-white/60 pr-4 pl-4 shadow-sm transition-colors focus-within:border-primary-400 sm:h-21 sm:gap-3.5 sm:pr-5.5 sm:pl-5.5",
        className,
      )}
    >
      <SearchIcon size={32} strokeWidth={1.6} className="size-6 shrink-0 text-neutral-700 sm:size-8" />
      <input
        ref={inputRef}
        type="search"
        name="q"
        required
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Search your learning"
        aria-keyshortcuts="Meta+K Control+K"
        placeholder="Ask anything about your learning..."
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-neutral-900 outline-none placeholder:text-neutral-500 sm:text-[19.5px] [&::-webkit-search-cancel-button]:appearance-none"
      />
      <span aria-hidden="true" className="hidden sm:flex">
        <Kbd size="lg">⌘ K</Kbd>
      </span>
    </Form>
  );
}
