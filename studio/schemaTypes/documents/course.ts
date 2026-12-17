import {BookIcon} from '@sanity/icons/Book'
import {defineArrayMember, defineField, defineType} from 'sanity'

const LEVELS = [
  {title: 'Beginner', value: 'beginner'},
  {title: 'Intermediate', value: 'intermediate'},
  {title: 'Advanced', value: 'advanced'},
]

type ModuleValue = {lessons?: Array<{_ref?: string}>}

/** Every lesson appears at most once across all of a course's modules. */
function validateUniqueLessons(modules: unknown) {
  const refs = ((modules as ModuleValue[] | undefined) ?? [])
    .flatMap((module) => module.lessons ?? [])
    .map((lesson) => lesson._ref)
    .filter(Boolean)
  return new Set(refs).size === refs.length || 'A lesson can only appear once in a course.'
}

export const course = defineType({
  name: 'course',
  type: 'document',
  icon: BookIcon,
  groups: [
    {name: 'overview', title: 'Overview', default: true},
    {name: 'curriculum', title: 'Curriculum'},
    {name: 'marketing', title: 'Marketing'},
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'overview',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'overview',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      group: 'overview',
      validation: (rule) => [
        rule.required(),
        rule.max(200).warning('Keep the summary under 200 characters.'),
      ],
    }),
    defineField({
      name: 'icon',
      type: 'image',
      group: 'overview',
      description:
        'Course logo shown on course tiles and search results. SVG or PNG, square. Without one, a square crop of the cover image is shown.',
      options: {accept: 'image/svg+xml,image/png,image/webp'},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => rule.required().warning('Describe the icon for screen readers.'),
        }),
      ],
    }),
    defineField({
      name: 'level',
      type: 'string',
      group: 'overview',
      options: {list: LEVELS, layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'instructor',
      type: 'reference',
      group: 'overview',
      to: [{type: 'instructor'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      type: 'reference',
      group: 'overview',
      to: [{type: 'category'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'modules',
      type: 'array',
      group: 'curriculum',
      of: [defineArrayMember({type: 'module'})],
      validation: (rule) => rule.required().min(1).custom(validateUniqueLessons),
    }),
    defineField({
      name: 'learningOutcomes',
      title: "What you'll learn",
      type: 'array',
      group: 'curriculum',
      of: [defineArrayMember({type: 'learningOutcome'})],
      validation: (rule) => rule.max(6).warning('Keep it to six outcomes or fewer.'),
    }),
    defineField({
      name: 'coverImage',
      type: 'image',
      group: 'marketing',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => rule.required().warning('Describe the image for screen readers.'),
        }),
      ],
    }),
    defineField({
      name: 'price',
      type: 'number',
      group: 'marketing',
      description: 'In USD. 0 means free.',
      validation: (rule) => rule.required().min(0).precision(2),
    }),
    defineField({
      name: 'popular',
      title: 'Popular',
      type: 'boolean',
      group: 'marketing',
      initialValue: false,
    }),
    defineField({
      name: 'studentCount',
      type: 'number',
      group: 'marketing',
      description: 'For display only.',
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  preview: {
    select: {title: 'title', level: 'level', modules: 'modules', icon: 'icon', cover: 'coverImage'},
    prepare({title, level, modules, icon, cover}) {
      const count = Array.isArray(modules) ? modules.length : 0
      const levelTitle = LEVELS.find((option) => option.value === level)?.title
      return {
        title,
        subtitle: [levelTitle, `${count} ${count === 1 ? 'module' : 'modules'}`]
          .filter(Boolean)
          .join(' · '),
        media: icon?.asset ? icon : cover,
      }
    },
  },
})
