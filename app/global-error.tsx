"use client";

import posthog from "posthog-js";
import NextError from "next/error";
import { useEffect } from "react";

// Next.js renders this when an error escapes every other boundary, including the root layout.
// The client-side exception autocapture does not see errors React has already caught, so report it here.
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <html>
      <body>
        {/* `NextError` is the default Next.js error page component. Its type requires a `statusCode` prop, so pass 0 to render a generic message. */}
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
