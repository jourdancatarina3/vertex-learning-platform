import {TargetIcon} from '@sanity/icons/Target'
import {defineField, defineType} from 'sanity'

/** Keys map to the web app's icon set; extend both together. */
const OUTCOME_ICONS = [
  {title: 'Target', value: 'target'},
  {title: 'Layout', value: 'layout'},
  {title: 'Chart', value: 'chart'},
  {title: 'Play', value: 'play'},
  {title: 'File', value: 'file'},
  {title: 'Bookmark', value: 'bookmark'},
  {title: 'Star', value: 'star'},
  {title: 'Lock', value: 'lock'},
  {title: 'Eye', value: 'eye'},
  {title: 'Folder', value: 'folder'},
  {title: 'Layers', value: 'layers'},
  {title: 'Workflow', value: 'workflow'},
  {title: 'Gauge', value: 'gauge'},
  {title: 'Rocket', value: 'rocket'},
  {title: 'Sparkles', value: 'sparkles'},
  {title: 'Shield', value: 'shield'},
  {title: 'Puzzle', value: 'puzzle'},
  {title: 'Code', value: 'code'},
]

/** One item in a course's "What you'll learn" section. */
export const learningOutcome = defineType({
  name: 'learningOutcome',
  type: 'object',
  icon: TargetIcon,
  fields: [
    defineField({
      name: 'icon',
      type: 'string',
      options: {list: OUTCOME_ICONS},
      initialValue: 'target',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'description',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'description'},
  },
})
