import {UserIcon} from '@sanity/icons/User'
import {defineField, defineType} from 'sanity'

export const instructor = defineType({
  name: 'instructor',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'name', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'photo',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => rule.required().warning('Describe the photo for screen readers.'),
        }),
      ],
    }),
    defineField({
      name: 'expertise',
      type: 'string',
      description: 'Short line shown under the name, e.g. "Senior frontend engineer · Next.js & React".',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({name: 'bio', type: 'text', rows: 5}),
  ],
  preview: {
    select: {title: 'name', subtitle: 'expertise', media: 'photo'},
  },
})
