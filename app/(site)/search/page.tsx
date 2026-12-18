import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/input";
import { QUERY_MAX_LENGTH } from "@/lib/search/schema";
import { FooterBars } from "../_components/footer-bars";
import { ResultsSkeleton, SearchResults } from "./_components/search-results";

export const metadata: Metadata = {
  title: "Search",
  description: "Search every Vertex lesson and video in plain English.",
};

function SearchForm({ query }: { query: string }) {
  return (
    <Form action="/search" role="search" className="mt-6">
      <SearchInput
        key={query}
        name="q"
        defaultValue={query}
        required
        minLength={2}
        maxLength={QUERY_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Search your learning"
        placeholder="Ask anything about your learning..."
        shortcut={null}
      />
    </Form>
  );
}

/** URL data is read only here, inside Suspense, so the page frame stays in the shared App Shell. */
async function SearchBody({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, QUERY_MAX_LENGTH) ?? "";

  return (
    <>
      <SearchForm query={query} />
      {query.length >= 2 ? (
        <SearchResults key={query} query={query} />
      ) : (
        <div className="mt-6 flex flex-col items-start gap-3">
          <p className="text-body text-neutral-500">
            Type a question or topic to search every lesson and video, or browse the catalog.
          </p>
          <Button href="/courses" variant="tertiary" size="md">
            Browse all courses
          </Button>
        </div>
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="px-5 pt-6 pb-16 sm:pt-8.5 sm:pr-[46px] sm:pl-[36px]">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} className="sm:pl-px" />
        <h1 className="mt-9 font-display text-[25px] leading-8 font-medium text-neutral-900">Search results</h1>
        <Suspense
          fallback={
            <>
              <SearchForm query="" />
              <ResultsSkeleton />
            </>
          }
        >
          <SearchBody searchParams={searchParams} />
        </Suspense>
      </div>
      <FooterBars className="mt-auto" />
    </main>
  );
}
