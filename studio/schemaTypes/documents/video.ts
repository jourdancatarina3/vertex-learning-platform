import {VideoIcon} from '@sanity/icons/Video'
import {defineArrayMember, defineField, defineType} from 'sanity'

const PROVIDERS = [
  {title: 'YouTube', value: 'youtube'},
  {title: 'Vimeo', value: 'vimeo'},
  {title: 'Bunny Stream', value: 'bunny'},
]

const startSeconds = defineField({
  name: 'startSeconds',
  type: 'number',
  validation: (rule) => rule.required().integer().min(0),
})

/**
 * Video intelligence for one unique lesson video, built by the offline
 * ingestion pipeline (AGENTS.md §9) and read only by search. Never shown to
 * learners on its own: search ties every hit back to the lesson whose
 * `videoUrl` equals `url`.
 *
 * Document id: `video-<provider>-<videoId>`, with any character outside
 * [A-Za-z0-9_-] replaced by "-".
 */
export const video = defineType({
  name: 'video',
  title: 'Video (generated)',
  type: 'document',
  icon: VideoIcon,
  readOnly: true,
  description: 'Written by the ingestion pipeline. Lessons link to it by video URL.',
  fields: [
    defineField({
      name: 'url',
      title: 'Video URL',
      type: 'url',
      description: 'Exactly the `videoUrl` of the lessons that play this video.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'provider',
      type: 'string',
      options: {list: PROVIDERS},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'videoId',
      title: 'Provider video id',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'chapters',
      title: 'Chapters (table of contents)',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'chapter',
          type: 'object',
          fields: [startSeconds, defineField({name: 'label', type: 'string'})],
          preview: {select: {title: 'label', subtitle: 'startSeconds'}},
        }),
      ],
    }),
    defineField({
      name: 'chunks',
      title: 'Transcript chunks',
      description: 'The transcript in short timestamped pieces. Never query the whole array.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'chunk',
          type: 'object',
          fields: [startSeconds, defineField({name: 'text', type: 'text', rows: 2})],
          preview: {select: {title: 'text', subtitle: 'startSeconds'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'url', provider: 'provider', chapters: 'chapters'},
    prepare({title, provider, chapters}) {
      const count = Array.isArray(chapters) ? chapters.length : 0
      const label = PROVIDERS.find((option) => option.value === provider)?.title
      return {title, subtitle: [label, `${count} ${count === 1 ? 'chapter' : 'chapters'}`].filter(Boolean).join(' · ')}
    },
  },
})
