import "server-only";

import { fetchPublished } from "@/lib/sanity/live";
import { CATEGORIES_QUERY } from "@/lib/sanity/queries";

/** All categories, alphabetical. */
export async function getCategories() {
  return fetchPublished(CATEGORIES_QUERY);
}
