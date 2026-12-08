import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'

export const RESOURCE_TYPES = [
  {title: 'PDF', value: 'pdf'},
  {title: 'Article', value: 'article'},
  {title: 'Documentation', value: 'documentation'},
  {title: 'Repository', value: 'repository'},
  {title: 'Video', value: 'video'},
  {title: 'Link', value: 'link'},
]

/** A lesson resource: an external file or page the learner can open. */
export const resource = defineType({
  name: 'resource',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'type',
      type: 'string',
      options: {list: RESOURCE_TYPES, layout: 'radio', direction: 'horizontal'},
      initialValue: 'link',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'description', type: 'text', rows: 2}),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.required().uri({scheme: ['http', 'https']}),
    }),
  ],
  preview: {
    select: {title: 'title', type: 'type', url: 'url'},
    prepare({title, type, url}) {
      const label = RESOURCE_TYPES.find((option) => option.value === type)?.title
      return {title, subtitle: [label, url].filter(Boolean).join(' · ')}
    },
  },
})
