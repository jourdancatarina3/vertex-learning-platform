import type {SchemaTypeDefinition} from 'sanity'

import {category} from './documents/category'
import {instructor} from './documents/instructor'
import {lesson} from './documents/lesson'
import {resource} from './objects/resource'
import {richText} from './objects/rich-text'

export const schemaTypes: SchemaTypeDefinition[] = [lesson, instructor, category, resource, richText]
