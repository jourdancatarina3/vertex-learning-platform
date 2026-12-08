import type {SchemaTypeDefinition} from 'sanity'

import {category} from './documents/category'
import {instructor} from './documents/instructor'

export const schemaTypes: SchemaTypeDefinition[] = [instructor, category]
