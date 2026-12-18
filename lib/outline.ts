/*
 * Course outline numbering. "Module 2" and "Lesson 2.1" are derived from the
 * order of modules and lessons in the course, never stored (AGENTS.md §8).
 */

type OutlineModule = {
  title: string;
  lessons: ReadonlyArray<{ _id: string } | null>;
};

type OutlineLesson<M extends OutlineModule> = NonNullable<M["lessons"][number]>;

export type NumberedModule<M extends OutlineModule> = Omit<M, "lessons"> & {
  /** 1-based module number. */
  number: number;
  /** Lessons with their label, e.g. "2.1". Unpublished (unresolved) lessons are dropped. */
  lessons: Array<OutlineLesson<M> & { number: string }>;
};

export function numberOutline<M extends OutlineModule>(modules: readonly M[]): NumberedModule<M>[] {
  return modules.map((module, moduleIndex) => ({
    ...module,
    number: moduleIndex + 1,
    lessons: (module.lessons ?? [])
      .filter((lesson): lesson is OutlineLesson<M> => lesson != null)
      .map((lesson, lessonIndex) => ({ ...lesson, number: `${moduleIndex + 1}.${lessonIndex + 1}` })),
  }));
}

export type LessonPosition = {
  moduleNumber: number;
  moduleTitle: string;
  /** e.g. "2.1", shown as "Lesson 2.1". */
  lessonNumber: string;
};

export function findLessonPosition<M extends OutlineModule>(
  modules: readonly NumberedModule<M>[],
  lessonId: string,
): LessonPosition | null {
  for (const courseModule of modules) {
    const lesson = courseModule.lessons.find((item) => item._id === lessonId);
    if (lesson) {
      return {
        moduleNumber: courseModule.number,
        moduleTitle: courseModule.title,
        lessonNumber: lesson.number,
      };
    }
  }
  return null;
}

/** Total length of a module's lessons, in seconds. */
export function moduleDurationSeconds(courseModule: {
  lessons: ReadonlyArray<{ duration?: number | null }>;
}): number {
  return courseModule.lessons.reduce((sum, lesson) => sum + (lesson.duration ?? 0), 0);
}

/** The lessons before and after `lessonId` in course order, across module boundaries. */
export function adjacentLessons<M extends OutlineModule>(
  modules: readonly NumberedModule<M>[],
  lessonId: string,
) {
  const lessons = modules.flatMap((courseModule) => courseModule.lessons);
  const index = lessons.findIndex((lesson) => lesson._id === lessonId);
  if (index === -1) return { previous: null, next: null };
  return { previous: lessons[index - 1] ?? null, next: lessons[index + 1] ?? null };
}
