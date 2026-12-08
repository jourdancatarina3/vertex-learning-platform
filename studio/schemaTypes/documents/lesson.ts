import {PlayIcon} from '@sanity/icons/Play'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {apiVersion} from '../../env'

/** Hosts we can embed and ingest captions from (AGENTS.md §9). */
const VIDEO_HOSTS = [
  /^(www\.|m\.)?youtube\.com$/,
  /^youtu\.be$/,
  /^(player\.)?vimeo\.com$/,
  /(^|\.)mediadelivery\.net$/,
]

function validateVideoUrl(value: string | undefined) {
  if (!value) return 'Add the lesson video URL (YouTube, Vimeo or Bunny Stream).'
  let hostname: string
  try {
    hostname = new URL(value).hostname
  } catch {
    return 'Enter a valid URL.'
  }
  return VIDEO_HOSTS.some((host) => host.test(hostname)) || 'Use a YouTube, Vimeo or Bunny Stream URL.'
}

/** 765 → "12:45", 3725 → "1:02:05". */
function formatTimestamp(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = Math.floor(totalSeconds % 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

export const lesson = defineType({
  name: 'lesson',
  type: 'document',
  icon: PlayIcon,
  groups: [
    {name: 'video', title: 'Video', default: true},
    {name: 'content', title: 'Content'},
    {name: 'resources', title: 'Resources'},
  ],
  // The web derives a lesson's course by reverse reference, so a lesson belongs to one course.
  validation: (rule) =>
    rule
      .custom(async (document, context) => {
        if (!document?._id) return true
        const id = document._id.replace(/^drafts\./, '')
        const courses = await context
          .getClient({apiVersion})
          .withConfig({perspective: 'published'})
          .fetch<number>('count(*[_type == "course" && references($id)])', {id})
        return courses <= 1 || 'This lesson is used by more than one course. Use it in one course only.'
      })
      .warning(),
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'video',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'video',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'videoUrl',
      title: 'Video URL',
      type: 'url',
      group: 'video',
      description: 'YouTube, Vimeo or Bunny Stream link. Played on the lesson page with the provider’s embed.',
      // Custom rule instead of required(): imports bypass Studio validation, so the type stays nullable.
      validation: (rule) => rule.uri({scheme: ['https']}).custom(validateVideoUrl),
    }),
    defineField({
      name: 'poster',
      type: 'image',
      group: 'video',
      description: 'Thumbnail shown on lesson cards and before playback.',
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
      name: 'durationSeconds',
      title: 'Duration (seconds)',
      type: 'number',
      group: 'video',
      description: 'Video length in seconds, e.g. 765 for 12:45.',
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: 'isFreePreview',
      title: 'Free preview',
      type: 'boolean',
      group: 'video',
      description: 'Shows a "Free preview" label. Not access control.',
      initialValue: false,
    }),
    defineField({
      name: 'studentCount',
      type: 'number',
      group: 'video',
      description: 'For display only.',
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({
      name: 'keyPoints',
      title: 'In this lesson you will',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => [
        rule.required().min(1),
        rule.max(6).warning('Keep it to six points or fewer.'),
      ],
    }),
    defineField({name: 'notes', type: 'richText', group: 'content'}),
    defineField({name: 'proTip', type: 'text', rows: 3, group: 'content'}),
    defineField({
      name: 'resources',
      type: 'array',
      group: 'resources',
      of: [defineArrayMember({type: 'resource'})],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      durationSeconds: 'durationSeconds',
      isFreePreview: 'isFreePreview',
      media: 'poster',
    },
    prepare({title, durationSeconds, isFreePreview, media}) {
      const parts = [
        typeof durationSeconds === 'number' ? formatTimestamp(durationSeconds) : null,
        isFreePreview ? 'Free preview' : null,
      ]
      return {title, subtitle: parts.filter(Boolean).join(' · '), media}
    },
  },
})
