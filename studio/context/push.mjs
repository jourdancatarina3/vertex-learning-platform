/**
 * Saves the search config (Context Instructions + GROQ filter) on the
 * `vertex-search` MCP endpoint. The files next to this script are the source
 * of truth; edits reach the search agent within its 5-minute initial-context
 * cache, with no web deploy.
 *
 *   npm run context:push
 */
import {spawnSync} from 'node:child_process'
import {readFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const here = (file) => fileURLToPath(new URL(file, import.meta.url))
if (existsSync(here('../.env.local'))) process.loadEnvFile(here('../.env.local'))

const organization = process.env.SANITY_ORGANIZATION_ID
if (!organization) {
  console.error('Set SANITY_ORGANIZATION_ID in studio/.env.local (see studio/.env.example).')
  process.exit(1)
}

const endpoint = 'vertex-search'
const instructions = readFileSync(here('./vertex-search.instructions.md'), 'utf8').trim()
const filter = readFileSync(here('./vertex-search.filter.groq'), 'utf8').trim()

const result = spawnSync(
  'npx',
  ['--no-install', 'sanity', 'context', 'mcp', 'update', endpoint,
    '--organization', organization, '--instructions', instructions, '--groq-filter', filter],
  {stdio: 'inherit'},
)
process.exit(result.status ?? 1)
