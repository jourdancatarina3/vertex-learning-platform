import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CourseCard } from "@/components/cards/course-card";
import { LessonCard } from "@/components/cards/lesson-card";
import { ResourceCard } from "@/components/cards/resource-card";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  AccessibilityIcon,
  BarChartIcon,
  BellIcon,
  BookmarkIcon,
  ChevronRightIcon,
  ClockIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileTextIcon,
  LayoutGridIcon,
  PlayCircleIcon,
  SearchIcon,
  TargetIcon,
  UserIcon,
} from "@/components/ui/icons";
import { SearchInput } from "@/components/ui/input";
import { Logo } from "@/components/ui/logo";
import { NavLink } from "@/components/ui/nav-link";
import { Pagination } from "@/components/ui/pagination";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Select } from "@/components/ui/select";
import { StatusIndicator, type Status } from "@/components/ui/status";
import { Panel, SectionHeader, SpecList, Sublabel, Swatch } from "./_components/showcase";

export const metadata: Metadata = {
  title: "Design System",
  description: "Vertex design tokens and components.",
};

/* Sheet data. Class names are written out in full so Tailwind generates them. */

const primaryColors = [
  { name: "Primary 500", hex: "#F97316", className: "bg-primary-500" },
  { name: "Primary 400", hex: "#FB923C", className: "bg-primary-400" },
  { name: "Primary 300", hex: "#FDBA74", className: "bg-primary-300" },
  { name: "Primary 200", hex: "#FED7AA", className: "bg-primary-200" },
  { name: "Primary 100", hex: "#FFEEE5", className: "bg-primary-100" },
];

const neutralColors = [
  { name: "Neutral 900", hex: "#0F172A", className: "bg-neutral-900" },
  { name: "Neutral 700", hex: "#334155", className: "bg-neutral-700" },
  { name: "Neutral 500", hex: "#64748B", className: "bg-neutral-500" },
  { name: "Neutral 300", hex: "#CBD5E1", className: "bg-neutral-300" },
  { name: "Neutral 200", hex: "#E2E8F0", className: "bg-neutral-200" },
  { name: "Neutral 100", hex: "#F1F5F9", className: "bg-neutral-100" },
  { name: "Neutral 50", hex: "#FAFAFC", className: "bg-neutral-50" },
  { name: "White", hex: "#FFFFFF", className: "bg-white" },
];

const typeScale = [
  { style: "Display 1", font: "Playfair Display", size: "48 / 56", weight: "Bold", use: "Page titles", display: true },
  { style: "Display 2", font: "Playfair Display", size: "36 / 44", weight: "Bold", use: "Section titles", display: true },
  { style: "Heading 1", font: "Inter", size: "28 / 36", weight: "Semi Bold", use: "Card titles" },
  { style: "Heading 2", font: "Inter", size: "22 / 30", weight: "Semi Bold", use: "Sub section" },
  { style: "Heading 3", font: "Inter", size: "18 / 26", weight: "Medium", use: "Small titles" },
  { style: "Body Large", font: "Inter", size: "16 / 24", weight: "Regular", use: "Body copy" },
  { style: "Body", font: "Inter", size: "14 / 20", weight: "Regular", use: "Supporting text" },
  { style: "Small", font: "Inter", size: "12 / 16", weight: "Regular", use: "Captions, meta" },
];

// Squares are drawn at the sheet's sizes (not to scale), labelled with the real values.
const spacingScale = [
  { px: 4, rem: "0.25rem", className: "size-[9px] rounded-[2px]" },
  { px: 8, rem: "0.5rem", className: "size-[17px] rounded-[3px]" },
  { px: 12, rem: "0.75rem", className: "size-[22px] rounded-xs" },
  { px: 16, rem: "1rem", className: "size-[28px] rounded-xs" },
  { px: 24, rem: "1.5rem", className: "size-[36px] rounded-xs" },
  { px: 32, rem: "2rem", className: "size-[44px] rounded-xs" },
  { px: 40, rem: "2.5rem", className: "size-[49px] rounded-xs" },
  { px: 48, rem: "3rem", className: "size-[54px] rounded-xs" },
  { px: 64, rem: "4rem", className: "size-[58px] rounded-xs" },
];

const radii = [
  { label: "4px", token: "xs", className: "rounded-xs" },
  { label: "8px", token: "sm", className: "rounded-sm" },
  { label: "12px", token: "md", className: "rounded-md" },
  { label: "16px", token: "lg", className: "rounded-lg" },
  { label: "24px", token: "xl", className: "rounded-xl" },
  { label: "Full", token: "circle", className: "rounded-full" },
];

const shadows = [
  { name: "Sm", value: "0 1px 2px 0", color: "rgba(15, 23, 42, 0.05)", className: "shadow-sm" },
  { name: "Md", value: "0 4px 12px -2px", color: "rgba(15, 23, 42, 0.08)", className: "shadow-md" },
  { name: "Lg", value: "0 12px 24px -4px", color: "rgba(15, 23, 42, 0.10)", className: "shadow-lg" },
  { name: "Xl", value: "0 20px 40px -8px", color: "rgba(15, 23, 42, 0.12)", className: "shadow-xl" },
];

const sheetIcons = [
  { Icon: BellIcon, name: "Notifications" },
  { Icon: SearchIcon, name: "Search" },
  { Icon: PlayCircleIcon, name: "Play" },
  { Icon: FileTextIcon, name: "Document" },
  { Icon: BookmarkIcon, name: "Bookmark" },
  { Icon: BarChartIcon, name: "Level" },
  { Icon: ClockIcon, name: "Duration" },
  { Icon: UserIcon, name: "Profile" },
  { Icon: ChevronRightIcon, name: "Next" },
];

const buttonStates = [
  { label: "Default", hover: false, disabled: false },
  { label: "Hover", hover: true, disabled: false },
  { label: "Disabled", hover: false, disabled: true },
];

const badges: { label: string; variant: BadgeVariant }[] = [
  { label: "Video", variant: "video" },
  { label: "Lesson", variant: "lesson" },
  { label: "Popular", variant: "popular" },
];

const statuses: Status[] = ["in-progress", "completed", "now-playing", "locked"];

const principles = [
  {
    title: "Clarity First",
    description: "Every element should communicate clearly.",
    icon: <EyeIcon size={42} strokeWidth={1.25} className="text-neutral-700" />,
  },
  {
    title: "Consistency",
    description: "Use components and patterns consistently across the platform.",
    icon: <LayoutGridIcon size={44} strokeWidth={1.25} className="text-neutral-700" />,
  },
  {
    title: "Focus & Calm",
    description: "Remove noise and help learners focus on what matters.",
    icon: <TargetIcon size={42} strokeWidth={1.25} className="text-neutral-700" />,
  },
  {
    title: "Accessible",
    description: "Design with accessibility and inclusivity in mind.",
    icon: (
      <span className="grid size-11 place-items-center rounded-full bg-line/50">
        <AccessibilityIcon size={26} strokeWidth={1.75} className="text-neutral-700" />
      </span>
    ),
  },
];

const panelPadding = "p-5 sm:p-7";

export default function DesignSystemPage() {
  return (
    <main className="mx-auto w-full max-w-[1536px] p-3 sm:p-5">
      <div className="flex flex-col gap-2.5">
        {/* Intro + 01 Colors */}
        <Panel aria-labelledby="ds-colors" className="grid lg:grid-cols-[309fr_690fr]">
          <div className="flex flex-col px-5 pt-8 pb-8 sm:px-9 sm:pt-10 2xl:px-11">
            <Logo size="lg" />
            <h1 className="mt-10 font-display text-[40px] leading-[1.15] font-bold text-neutral-900 sm:text-[52px] 2xl:text-[54px]">
              Design System
            </h1>
            <p className="mt-5.5 max-w-[22rem] text-[18px] leading-[34px] text-neutral-700">
              A unified design language for Vertex learning platform. Clean, modern and
              focused on clarity, consistency and intuitive learning experiences.
            </p>
            <p className="mt-auto pt-10 text-[13px] font-medium tracking-[0.12em] text-neutral-700 uppercase">
              Version 1.0
              <span aria-hidden="true" className="mx-2.5">
                ·
              </span>
              May 2025
            </p>
          </div>

          <div className="border-t border-line/60 px-5 py-8 sm:px-9 sm:py-9 lg:border-t-0 lg:border-l">
            <SectionHeader id="ds-colors" number="01">
              Colors
            </SectionHeader>
            <Sublabel className="mt-7">Primary</Sublabel>
            <div className="mt-3 flex flex-wrap gap-x-[clamp(16px,calc((100%-560px)/4),44px)] gap-y-6">
              {primaryColors.map((c) => (
                <Swatch key={c.name} name={c.name} hex={c.hex} className={`h-17 w-28 ${c.className}`} />
              ))}
            </div>
            <Sublabel className="mt-7">Neutral</Sublabel>
            <div className="mt-3 flex flex-wrap gap-x-[clamp(16px,calc((100%-640px)/7),40px)] gap-y-6">
              {neutralColors.map((c) => (
                <Swatch key={c.name} name={c.name} hex={c.hex} className={`h-14 w-20 ${c.className}`} />
              ))}
            </div>
          </div>
        </Panel>

        {/* 02 Typography + 03 Type scale */}
        <div className="grid gap-2.5 lg:grid-cols-[minmax(0,417fr)_minmax(max-content,574fr)]">
          <Panel aria-labelledby="ds-typography" className={`${panelPadding} sm:pt-8.5`}>
            <SectionHeader id="ds-typography" number="02">
              Typography
            </SectionHeader>
            <div className="mt-9.5 grid grid-cols-[96px_1fr] items-center gap-y-10 sm:grid-cols-[170px_1fr] sm:gap-y-13.5 sm:pl-5">
              <p aria-hidden="true" className="font-display text-[56px] leading-none font-semibold sm:text-[72px]">
                Ag
              </p>
              <div>
                <p className="font-display text-[24px] leading-8">Playfair Display</p>
                <Descriptors items={["Elegant", "Readable", "Timeless"]} />
              </div>
              <p aria-hidden="true" className="text-[56px] leading-none font-medium sm:text-[68px]">
                Ag
              </p>
              <div>
                <p className="text-heading-2 font-normal">Inter</p>
                <Descriptors items={["Clean", "Modern", "Highly legible"]} />
              </div>
            </div>
          </Panel>

          <Panel aria-labelledby="ds-type-scale" className={`${panelPadding} sm:pt-8.5`}>
            <SectionHeader id="ds-type-scale" number="03">
              Type Scale
            </SectionHeader>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[34rem] border-collapse text-left">
                <caption className="sr-only">Type scale</caption>
                <colgroup>
                  <col className="w-[19%]" />
                  <col className="w-[22%]" />
                  <col className="w-[21%]" />
                  <col className="w-[16%]" />
                  <col className="w-[22%]" />
                </colgroup>
                <thead>
                  <tr className="text-small font-medium text-neutral-500">
                    {["Style", "Font", "Size / Line Height", "Weight", "Use"].map((h) => (
                      <th key={h} scope="col" className="pr-4 pb-4 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-[13px] leading-5 text-neutral-500">
                  {typeScale.map((row) => (
                    <tr key={row.style}>
                      <th
                        scope="row"
                        className={
                          row.display
                            ? "py-[5px] pr-4 font-display text-[17px] leading-[21px] font-semibold whitespace-nowrap text-neutral-900"
                            : "py-[5px] pr-4 text-body-lg leading-[21px] font-medium whitespace-nowrap text-neutral-900"
                        }
                      >
                        {row.style}
                      </th>
                      <td className="py-1 pr-4 whitespace-nowrap">{row.font}</td>
                      <td className="py-1 pr-4 whitespace-nowrap">{row.size}</td>
                      <td className="py-1 pr-4 whitespace-nowrap">{row.weight}</td>
                      <td className="py-1 whitespace-nowrap">{row.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        {/* 04 Spacing + 05 Radius & shadows */}
        <div className="grid gap-2.5 xl:grid-cols-[minmax(0,524fr)_minmax(max-content,467fr)]">
          <Panel aria-labelledby="ds-spacing" className={panelPadding}>
            <SectionHeader id="ds-spacing" number="04">
              Spacing System
            </SectionHeader>
            <Sublabel className="mt-4">Base unit: 4px</Sublabel>
            <ul className="mt-2.5 flex flex-wrap justify-between gap-y-6 sm:-mx-3">
              {spacingScale.map((s) => (
                <li key={s.px} className="flex w-16 flex-col items-center text-center">
                  <div className="flex h-15 items-end">
                    <div className={`bg-primary-500/25 ${s.className}`} />
                  </div>
                  <p className="mt-6 text-body font-medium text-neutral-900">{s.px}</p>
                  <p className="mt-1 text-small text-neutral-500">({s.rem})</p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel aria-labelledby="ds-radius" className={panelPadding}>
            <SectionHeader id="ds-radius" number="05">
              Radius &amp; Shadows
            </SectionHeader>
            <Sublabel className="mt-4">Radius</Sublabel>
            <ul className="mt-2 grid grid-cols-3 gap-y-6 sm:grid-cols-6">
              {radii.map((r) => (
                <li key={r.token} className="flex flex-col items-center text-center">
                  <div className={`size-13 border border-line bg-white ${r.className}`} />
                  <p className="mt-3 text-body text-neutral-900">{r.label}</p>
                  <p className="text-small text-neutral-500">({r.token})</p>
                </li>
              ))}
            </ul>
            <Sublabel className="mt-7">Shadows</Sublabel>
            <ul className="mt-1.5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {shadows.map((s) => (
                <li key={s.name} className={`rounded-md bg-white p-3 ${s.className}`}>
                  <p className="text-body-lg font-medium text-neutral-900">{s.name}</p>
                  <p className="mt-1 text-[11px] leading-5 text-neutral-500 md:whitespace-nowrap">
                    {s.value}
                    <br />
                    {s.color}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        {/* 06 Icons + 07 Buttons + 08 Inputs */}
        <div className="grid gap-2.5 md:grid-flow-dense md:grid-cols-2 xl:grid-cols-[minmax(0,307fr)_minmax(max-content,442fr)_minmax(0,234fr)]">
          <Panel aria-labelledby="ds-icons" className={`${panelPadding} sm:pb-5`}>
            <SectionHeader id="ds-icons" number="06">
              Icons
            </SectionHeader>
            <Sublabel className="mt-5">Outline Style</Sublabel>
            <IconRow variant="outline" />
            <Sublabel className="mt-6">Filled Style</Sublabel>
            <IconRow variant="filled" />
            <Sublabel className="mt-9">Icon Specs</Sublabel>
            <SpecList
              className="mt-1"
              items={[
                "24x24px grid",
                "2px stroke width (outline)",
                "Rounded line caps",
                "Consistent optical balance",
              ]}
            />
          </Panel>

          <Panel aria-labelledby="ds-buttons" className={`${panelPadding} sm:pb-5 md:col-span-2 xl:col-span-1`}>
            <SectionHeader id="ds-buttons" number="07">
              Buttons
            </SectionHeader>
            <div className="-mx-1 mt-5 overflow-x-auto px-1 pb-1">
              <div className="grid w-max grid-cols-[auto_repeat(4,auto)] items-center gap-x-6 gap-y-4">
                <span aria-hidden="true" />
                {["Primary", "Secondary", "Tertiary", "Text"].map((h) => (
                  <p key={h} className="mb-0.5 text-body text-neutral-500">
                    {h}
                  </p>
                ))}
                {buttonStates.map((state) => (
                  <ButtonRow key={state.label} {...state} />
                ))}
              </div>
            </div>
            <Sublabel className="mt-3.5">Button Specs</Sublabel>
            <SpecList
              className="mt-1"
              items={[
                "Height: 44px (default)",
                "Padding: 0 16px (lg), 0 12px (md)",
                "Radius: 12px",
                "Font: Inter Medium (14–16px)",
              ]}
            />
          </Panel>

          <Panel aria-labelledby="ds-inputs" className={`${panelPadding} sm:pb-5`}>
            <SectionHeader id="ds-inputs" number="08">
              Inputs
            </SectionHeader>
            <Sublabel className="mt-5">Search / Text Input</Sublabel>
            <SearchInput aria-label="Search" className="mt-2" />
            <Sublabel className="mt-5">Select</Sublabel>
            <Select aria-label="Sort by" defaultValue="relevant" className="mt-2">
              <option value="relevant">Most Relevant</option>
              <option value="newest">Newest</option>
              <option value="shortest">Shortest</option>
            </Select>
            <Sublabel className="mt-4">Field Specs</Sublabel>
            <SpecList
              className="mt-1"
              items={[
                "Height: 44px",
                "Radius: 12px",
                "Border: 1px solid #E2E8F0",
                "Padding: 0 16px",
                "Focus: Border color #FB923C",
              ]}
            />
          </Panel>
        </div>

        {/* 09 Badges + 10 Status + 11 Progress */}
        <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-[minmax(0,307fr)_minmax(max-content,330fr)_minmax(0,347fr)]">
          <Panel aria-labelledby="ds-badges" className={panelPadding}>
            <SectionHeader id="ds-badges" number="09">
              Badges / Tags
            </SectionHeader>
            <ul className="mt-5 grid grid-cols-3 gap-4">
              {badges.map((b) => (
                <li key={b.variant}>
                  <p className="text-[13px] leading-5 text-neutral-900">{b.label}</p>
                  <Badge variant={b.variant} className="mt-3" />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel aria-labelledby="ds-status" className={panelPadding}>
            <SectionHeader id="ds-status" number="10">
              Status / Indicators
            </SectionHeader>
            <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              {statuses.map((s) => (
                <li key={s}>
                  <StatusIndicator status={s} />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel aria-labelledby="ds-progress" className={`${panelPadding} md:col-span-2 xl:col-span-1`}>
            <SectionHeader id="ds-progress" number="11">
              Progress Bar
            </SectionHeader>
            <ProgressBar value={35} label="Course progress" className="mt-10" />
          </Panel>
        </div>

        {/* 12 Cards */}
        <Panel aria-labelledby="ds-cards" className="px-5 pt-5 pb-5 sm:px-7 sm:pt-7">
          <SectionHeader id="ds-cards" number="12">
            Cards
          </SectionHeader>
          <div className="mt-3 grid gap-x-11.5 gap-y-6 md:grid-cols-2 xl:grid-cols-[325fr_355fr_325fr_295fr]">
            <CardSpecimen label="Course Card">
              <CourseCard
                title="Next.js for Production"
                description="Build scalable, high-performance web applications with Next.js."
                icon={
                  <span className="grid size-full place-items-center bg-neutral-900 text-[26px] leading-none font-medium text-white">
                    N
                  </span>
                }
                level="Intermediate"
                duration="18h 24m"
                moduleCount={12}
              />
            </CardSpecimen>
            <CardSpecimen label="Lesson Card (Video)">
              <LessonCard
                kind="video"
                title="Data Fetching in Server Components"
                description="Learn how to fetch data on the server using async/await and Next.js best practices."
                meta={["Lesson 5.1", "12:45"]}
                ctaLabel="Watch from 12:45"
                href="/design-system"
              />
            </CardSpecimen>
            <CardSpecimen label="Lesson Card (Lesson)">
              <LessonCard
                kind="lesson"
                title="Data Fetching & Caching"
                description="Explore different data fetching methods in Next.js and how to cache and revalidate data for optimal performance."
                meta={["Module 5"]}
                href="/design-system"
              />
            </CardSpecimen>
            <CardSpecimen label="Resource Card">
              <ResourceCard
                title="Caching and Revalidation Guide"
                description="Deep dive into Next.js caching strategies."
                fileType="PDF"
                fileSize="1.2 MB"
                href="https://nextjs.org/docs/app/getting-started/caching"
              />
            </CardSpecimen>
          </div>
        </Panel>

        {/* 13 Navigation + 14 Principles */}
        <Panel aria-labelledby="ds-navigation">
          <div className="grid divide-y divide-line/60 xl:grid-cols-[308fr_370fr_321fr] xl:divide-x xl:divide-y-0">
            <div className="px-5 pt-6 pb-6 sm:px-6.5">
              <SectionHeader id="ds-navigation" number="13">
                Navigation
              </SectionHeader>
              <div className="mt-5 flex flex-wrap items-center gap-x-10 gap-y-4 sm:pl-6 2xl:pl-8">
                <Logo href="/" />
                <nav aria-label="Main" className="flex items-center gap-10 sm:ml-10 2xl:ml-12">
                  <NavLink href="/design-system" active>
                    Courses
                  </NavLink>
                  <NavLink href="/design-system">My Learning</NavLink>
                </nav>
              </div>
            </div>
            <div className="px-5 pt-8 pb-6 sm:pr-4 sm:pl-8 2xl:pl-14">
              <p className="text-body text-neutral-700">Breadcrumbs</p>
              <Breadcrumbs
                className="mt-3"
                items={[
                  { label: "All Courses", href: "/design-system" },
                  { label: "Next.js for Production", href: "/design-system" },
                  { label: "Data Fetching & Caching" },
                ]}
              />
            </div>
            <div className="px-5 pt-8 pb-4 sm:pl-11">
              <p className="text-body text-neutral-700">Pagination</p>
              <div className="-m-1 mt-2 overflow-x-auto p-1">
                <Pagination page={1} totalPages={8} hrefFor={(p) => `/design-system?page=${p}`} />
              </div>
            </div>
          </div>

          <section
            aria-labelledby="ds-principles"
            className="grid items-center gap-x-6 gap-y-6 border-t border-line/60 px-5 pt-4.5 pb-3 sm:grid-cols-2 sm:px-6.5 xl:grid-cols-[192px_174fr_212fr_198fr_252fr]"
          >
            <div className="sm:col-span-2 xl:col-span-1">
              <SectionHeader id="ds-principles" number="14">
                Principles
              </SectionHeader>
            </div>
            {principles.map((p) => (
              <div key={p.title} className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center">{p.icon}</span>
                <div>
                  <h3 className="text-small font-semibold text-neutral-900">{p.title}</h3>
                  <p className="mt-0.5 max-w-[11.75rem] text-small leading-5 text-neutral-500">
                    {p.description}
                  </p>
                </div>
              </div>
            ))}
          </section>
        </Panel>
      </div>
    </main>
  );
}

function Descriptors({ items }: { items: string[] }) {
  return (
    <p className="mt-2 text-body text-neutral-500">
      {items.map((item, index) => (
        <span key={item}>
          {index > 0 ? (
            <span aria-hidden="true" className="mx-2 text-primary-500">
              •
            </span>
          ) : null}
          {item}
        </span>
      ))}
    </p>
  );
}

function IconRow({ variant }: { variant: "outline" | "filled" }) {
  return (
    <ul className="mt-4 flex flex-wrap justify-between gap-2 text-neutral-900">
      {sheetIcons.map(({ Icon, name }) => (
        <li key={name}>
          <Icon variant={variant} title={`${name} (${variant})`} />
        </li>
      ))}
    </ul>
  );
}

function ButtonRow({ label, hover, disabled }: { label: string; hover: boolean; disabled: boolean }) {
  const forced = hover ? "" : undefined;
  return (
    <>
      <p className="text-body font-medium text-neutral-900">{label}</p>
      <Button size="md" data-hover={forced} disabled={disabled}>
        Get Started
      </Button>
      <Button variant="secondary" size="md" data-hover={forced} disabled={disabled}>
        Explore Courses
      </Button>
      <Button
        variant="tertiary"
        size="md"
        data-hover={forced}
        disabled={disabled}
        trailingIcon={<ExternalLinkIcon size={18} />}
      >
        View Lesson
      </Button>
      <Button
        variant="text"
        size="md"
        data-hover={forced}
        disabled={disabled}
        trailingIcon={<PlayCircleIcon size={18} />}
      >
        Watch Video
      </Button>
    </>
  );
}

function CardSpecimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <p className="text-small text-neutral-700">{label}</p>
      <div className="mt-2 flex flex-1 flex-col *:flex-1">{children}</div>
    </div>
  );
}
