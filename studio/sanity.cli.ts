import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET,
  },
  deployment: {
    // Printed by the first `sanity deploy`; keeps later deploys non-interactive.
    appId: process.env.SANITY_STUDIO_APP_ID,
    autoUpdates: true,
  },
  schemaExtraction: {
    enforceRequiredFields: true,
  },
  // Types for the web workspace (repo root): queries live in app/, components/ and lib/.
  typegen: {
    enabled: true,
    path: '../{app,components,lib}/**/*.{ts,tsx}',
    schema: 'schema.json',
    generates: '../sanity.types.ts',
    overloadClientMethods: true,
  },
})
