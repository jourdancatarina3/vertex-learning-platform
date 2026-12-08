import "server-only";

import type { QueryParams } from "next-sanity";
import { defineLive } from "next-sanity/live";
import { client } from "./client";

/**
 * The dataset is private: the Viewer token is read on the server only (here and
 * on the base client, see `client.ts`). `browserToken: false` keeps it out of the
 * browser; `<SanityLive />` listens to the Live Content API without a token and
 * revalidates the matching cache tags.
 */
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: process.env.SANITY_API_READ_TOKEN,
  browserToken: false,
  strict: true,
});

/**
 * The app's one cache boundary for Sanity reads. `sanityFetch` adds the cache
 * tags and lifetime; content changes arrive through `<SanityLive />`.
 */
export async function fetchPublished<const QueryString extends string>(
  query: QueryString,
  params: QueryParams = {},
) {
  "use cache";
  const { data } = await sanityFetch({ query, params, perspective: "published", stega: false });
  return data;
}
