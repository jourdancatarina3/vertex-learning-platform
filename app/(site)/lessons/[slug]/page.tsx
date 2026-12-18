import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { formatLength } from "@/lib/format";
import { getLesson, getLessonSlugs, type LessonDetail } from "@/lib/lessons";
import { moduleDurationSeconds } from "@/lib/outline";
import { parseVideoUrl } from "@/lib/video";
import { LessonContent } from "./_components/lesson-content";
import { LessonFooter, type FooterLesson } from "./_components/lesson-footer";
import { LessonHeader } from "./_components/lesson-header";
import { LessonNotes } from "./_components/lesson-notes";
import { LessonSidebar, type SidebarModule } from "./_components/lesson-sidebar";
import { LessonTabs } from "./_components/lesson-tabs";
import { LessonVideo } from "./_components/lesson-video";
import { LessonViewTracker } from "./_components/lesson-view-tracker";
import { StaticPlayOverlay, VideoPosterFrame, type VideoPoster } from "./_components/video-player";

export async function generateStaticParams() {
  return getLessonSlugs();
}

export async function generateMetadata({
  params,
}: PageProps<"/lessons/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await getLesson(slug);
  if (!lesson) return {};
  return { title: lesson.title, description: lesson.subtitle ?? undefined };
}

function videoPoster(lesson: LessonDetail): VideoPoster | null {
  const thumbnail = lesson.thumbnail;
  if (!thumbnail?.asset?.url) return null;
  const hotspot = thumbnail.hotspot;
  return {
    src: thumbnail.asset.url,
    alt: thumbnail.alt,
    lqip: thumbnail.asset.metadata?.lqip ?? undefined,
    // The CDN pattern rejects image-builder query strings, so the hotspot becomes object-position.
    position: hotspot ? `${hotspot.x * 100}% ${hotspot.y * 100}%` : undefined,
  };
}

function footerLesson(lesson: LessonDetail["previous"]): FooterLesson {
  return lesson ? { slug: lesson.slug, title: lesson.title, duration: formatLength(lesson.duration) } : null;
}

// Progress tracking isn't built yet: every learner is at 0% with nothing completed.
const progress = { percent: 0, completedLessonIds: [] as string[] };

export default async function LessonPage({ params, searchParams }: PageProps<"/lessons/[slug]">) {
  const { slug } = await params;
  const lesson = await getLesson(slug);
  if (!lesson) notFound();

  const { course, position } = lesson;
  const courseHref = course ? `/courses/${course.slug}` : null;
  const completed = new Set(progress.completedLessonIds);

  const modules: SidebarModule[] =
    course?.modules.map((courseModule) => ({
      key: courseModule._key,
      number: courseModule.number,
      title: courseModule.title,
      duration: formatLength(moduleDurationSeconds(courseModule)),
      completed:
        courseModule.lessons.length > 0 &&
        courseModule.lessons.every((item) => completed.has(item._id)),
      lessons: courseModule.lessons.map((item) => ({
        id: item._id,
        title: item.title,
        href: `/lessons/${item.slug}`,
        duration: formatLength(item.duration),
        current: item._id === lesson._id,
      })),
    })) ?? [];

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "All Courses", href: "/courses" },
    ...(course && courseHref ? [{ label: course.title, href: courseHref }] : []),
    ...(position ? [{ label: position.moduleTitle }] : []),
    { label: lesson.title },
  ];

  const poster = videoPoster(lesson);

  return (
    <main className="flex flex-1 flex-col">
      <LessonViewTracker
        lessonSlug={lesson.slug}
        courseSlug={course?.slug ?? null}
        lessonNumber={position?.lessonNumber ?? null}
        freePreview={lesson.freePreview}
      />
      <div className="flex flex-1 flex-col lg:flex-row lg:pl-[15px]">
        {course && courseHref && position ? (
          <LessonSidebar
            course={{
              title: course.title,
              href: courseHref,
              icon: course.icon.src ? { src: course.icon.src, alt: course.icon.alt } : null,
            }}
            modules={modules}
            currentModule={position.moduleNumber}
            progressPercent={progress.percent}
          />
        ) : null}

        <div className="min-w-0 flex-1 px-5 pt-6 pb-8 sm:px-9 lg:pt-[33px] lg:pb-[15px]">
          <Breadcrumbs items={breadcrumbs} className="[&_ol]:gap-x-3.5 [&_ol]:text-[12px]" />

          <LessonHeader
            title={lesson.title}
            slug={lesson.slug}
            lessonNumber={position?.lessonNumber ?? null}
            subtitle={lesson.subtitle}
            duration={formatLength(lesson.duration)}
            level={course?.level ?? null}
            studentCount={lesson.studentCount}
            className="mt-[28px]"
          />

          <Suspense
            fallback={
              <VideoPosterFrame poster={poster} className="mt-[25px]">
                <StaticPlayOverlay />
              </VideoPosterFrame>
            }
          >
            <div className="mt-[25px]">
              <LessonVideo
                searchParams={searchParams}
                source={parseVideoUrl(lesson.videoUrl)}
                duration={lesson.duration}
                title={lesson.title}
                lessonSlug={lesson.slug}
                poster={poster}
              />
            </div>
          </Suspense>

          <LessonTabs
            className="mt-[34px]"
            tabs={[
              {
                id: "content",
                label: "Lesson Content",
                content: (
                  <LessonContent
                    intro={lesson.intro}
                    keyPoints={lesson.keyPoints}
                    proTip={lesson.proTip}
                    resources={lesson.resources}
                  />
                ),
              },
              { id: "notes", label: "Notes", content: <LessonNotes notes={lesson.notes} /> },
            ]}
          />
        </div>
      </div>

      {course ? (
        <LessonFooter previous={footerLesson(lesson.previous)} next={footerLesson(lesson.next)} />
      ) : null}
    </main>
  );
}
