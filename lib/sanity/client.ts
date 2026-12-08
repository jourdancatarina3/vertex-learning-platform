import "server-only";

import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "./env";

/**
 * Server-only client for published content in the private dataset.
 *
 * The Viewer token sits on the client itself because `defineLive`'s
 * `sanityFetch` only sends `serverToken` for draft perspectives or stega; for
 * published reads it passes `token: undefined`, and `@sanity/client` then falls
 * back to this one. `<SanityLive />` never forwards it to the browser (it sends
 * only `browserToken`, which is disabled in `live.ts`).
 */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
});
