/** Public Sanity coordinates. Not secrets; the read token lives in `live.ts`. */
export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
);

export const apiVersion = "2026-12-08";

function assertValue<T>(value: T | undefined, errorMessage: string): T {
  if (value === undefined || value === "") throw new Error(errorMessage);
  return value;
}
