/** Studio env. Vite exposes only `SANITY_STUDIO_*` vars to the bundle. */
export const projectId = assertValue(
  process.env.SANITY_STUDIO_PROJECT_ID,
  'Missing environment variable: SANITY_STUDIO_PROJECT_ID',
)

export const dataset = assertValue(
  process.env.SANITY_STUDIO_DATASET,
  'Missing environment variable: SANITY_STUDIO_DATASET',
)

export const apiVersion = '2026-12-08'

function assertValue<T>(value: T | undefined, errorMessage: string): T {
  if (value === undefined || value === '') throw new Error(errorMessage)
  return value
}
