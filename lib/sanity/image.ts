import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId, dataset });

/** Image CDN URL builder (crop and hotspot aware). */
export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}
