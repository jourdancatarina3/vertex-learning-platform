import {UserIcon} from '@sanity/icons/User'
import {defineArrayMember, defineField, defineType} from 'sanity'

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
      type: 'array',
      description: 'Topics this instructor teaches, e.g. "React", "Next.js".',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
      validation: (rule) => [
        rule.required().min(1).unique(),
        rule.max(6).warning('Keep it to six topics or fewer.'),
      ],
    }),
    defineField({name: 'bio', type: 'richText'}),
  ],
  preview: {
    select: {title: 'name', expertise: 'expertise', media: 'photo'},
    prepare({title, expertise, media}) {
      return {title, subtitle: Array.isArray(expertise) ? expertise.join(' · ') : undefined, media}
    },
  },
})
