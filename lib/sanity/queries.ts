import { defineQuery } from "next-sanity";

/*
 * All GROQ for the web app. Filters use indexed fields (`_type`, `slug.current`,
 * `_ref`); references are only resolved in projections. Run `npm run typegen`
 * in `studio/` after editing to refresh `sanity.types.ts`.
 */

const imageFields = /* groq */ `
  alt,
  hotspot,
  crop,
  asset->{ _id, url, metadata { lqip, dimensions { width, height } } }
`;

/**
 * The course logo, or the cover image for courses without one (tiles crop it square).
 * Plain asset URLs only: `next.config.ts` remotePatterns reject query strings.
 */
const courseIconField = /* groq */ `
  "icon": {
    "src": coalesce(icon.asset->url, coverImage.asset->url),
    "alt": coalesce(icon.alt, coverImage.alt, title)
  }
`;

const courseSummaryFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  summary,
  level,
  price,
  popular,
  ${courseIconField},
  "category": category->{ title, "slug": slug.current },
  "moduleCount": count(modules),
  "lessonCount": count(modules[].lessons[]),
  "durationSeconds": math::sum(modules[].lessons[]->duration)
`;

const instructorCardFields = /* groq */ `
  _id,
  name,
  "slug": slug.current,
  expertise,
  photo { ${imageFields} }
`;

/** Lessons as listed in a course outline; numbering is derived in `lib/outline.ts`. */
const outlineFields = /* groq */ `
  _key,
  title,
  summary,
  "lessons": lessons[]->{ _id, title, "slug": slug.current, duration, freePreview }
`;

const catalogOrder = /* groq */ `order(coalesce(popular, false) desc, _createdAt asc)`;

export const COURSES_QUERY = defineQuery(/* groq */ `
  *[_type == "course" && defined(slug.current)] | ${catalogOrder} {
    ${courseSummaryFields}
  }
`);

export const COURSE_QUERY = defineQuery(/* groq */ `
  *[_type == "course" && slug.current == $slug][0]{
    ${courseSummaryFields},
    studentCount,
    "logo": icon{ alt, "url": asset->url },
    coverImage { ${imageFields} },
    learningOutcomes[]{ _key, icon, title, description },
    "instructor": instructor->{ ${instructorCardFields} },
    "modules": modules[]{ ${outlineFields} }
  }
`);

export const COURSE_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "course" && defined(slug.current)]{ "slug": slug.current }
`);

/** A lesson and its course, derived by reverse reference (lessons don't store their course). */
export const LESSON_QUERY = defineQuery(/* groq */ `
  *[_type == "lesson" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    videoUrl,
    duration,
    freePreview,
    studentCount,
    thumbnail { ${imageFields} },
    keyPoints,
    notes,
    "intro": pt::text(notes[style == "normal" && !defined(listItem)][0]),
    proTip,
    resources[]{ _key, type, title, description, url },
    "course": *[_type == "course" && references(^._id)][0]{
      _id,
      title,
      "slug": slug.current,
      level,
      ${courseIconField},
      "instructor": instructor->{ ${instructorCardFields} },
      "modules": modules[]{ ${outlineFields} }
    }
  }
`);

/**
 * Search verification (lib/search/hydrate.ts): the lessons the search agent
 * picked, with everything a result card shows, all read from Sanity. The
 * video lookup returns only the chapters and chunks at the requested seconds
 * (plus the chapter start times for clip lengths), never the whole transcript.
 */
export const SEARCH_HITS_QUERY = defineQuery(/* groq */ `
  *[_type == "lesson" && _id in $ids && defined(slug.current)]{
    _id,
    title,
    "slug": slug.current,
    duration,
    thumbnail { ${imageFields} },
    keyPoints,
    "intro": pt::text(notes[style == "normal" && !defined(listItem)][0]),
    "course": *[_type == "course" && references(^._id) && defined(slug.current)][0]{
      _id,
      title,
      "slug": slug.current,
      ${courseIconField},
      "modules": modules[]{ title, "lessons": lessons[]->{ _id } }
    },
    "video": *[_type == "video" && url == ^.videoUrl][0]{
      "chapterStarts": chapters[].startSeconds,
      "chapters": chapters[startSeconds in $seconds]{ startSeconds, label },
      "chunks": chunks[startSeconds in $seconds]{ startSeconds, text }
    }
  }
`);

export const LESSON_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "lesson" && defined(slug.current)]{ "slug": slug.current }
`);

export const INSTRUCTOR_QUERY = defineQuery(/* groq */ `
  *[_type == "instructor" && slug.current == $slug][0]{
    ${instructorCardFields},
    bio,
    "courses": *[_type == "course" && instructor._ref == ^._id && defined(slug.current)] | ${catalogOrder} {
      ${courseSummaryFields}
    }
  }
`);

export const INSTRUCTOR_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "instructor" && defined(slug.current)]{ "slug": slug.current }
`);

export const CATEGORIES_QUERY = defineQuery(/* groq */ `
  *[_type == "category" && defined(slug.current)] | order(title asc){
    _id,
    title,
    "slug": slug.current,
    description
  }
`);
