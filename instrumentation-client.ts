import posthog from "posthog-js";

type ClerkUserSnapshot = {
  id: string;
  fullName?: string | null;
  username?: string | null;
  primaryEmailAddress?: { emailAddress?: string | null } | null;
};

type ClerkLike = {
  addListener: (listener: (resources: { user?: ClerkUserSnapshot | null }) => void) => unknown;
};

/**
 * Keeps PostHog's identity in step with Clerk's. Clerk's own client script
 * loads after hydration and exposes `window.Clerk`, so wait for it, then
 * subscribe once: the listener fires with the current state straight away and
 * again on every sign-in or sign-out. The Clerk user id is the distinct id;
 * email and name are person properties only.
 */
function identifyClerkUser() {
  let identifiedId: string | null = null;

  const subscribe = (clerk: ClerkLike) => {
    clerk.addListener(({ user }) => {
      if (user?.id) {
        if (identifiedId === user.id) return;
        // Switching directly between accounts: start clean before identifying.
        if (identifiedId) posthog.reset();
        identifiedId = user.id;
        posthog.identify(user.id, {
          email: user.primaryEmailAddress?.emailAddress ?? undefined,
          name: user.fullName ?? undefined,
          username: user.username ?? undefined,
        });
      } else if (identifiedId) {
        // Signed out: the transition out of an identified session.
        identifiedId = null;
        posthog.reset();
      }
    });
  };

  let attempts = 0;
  const timer = setInterval(() => {
    const clerk = (window as unknown as { Clerk?: ClerkLike }).Clerk;
    if (clerk && typeof clerk.addListener === "function") {
      clearInterval(timer);
      subscribe(clerk);
    } else if (++attempts >= 300) {
      clearInterval(timer);
    }
  }, 200);
}

// Leave missing tokens unset and leave the client uninitialized rather than passing an empty or placeholder key.
const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

if (token) {
  posthog.init(token, {
    api_host: "/ingest",
    // The PostHog app for your region
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes("eu.")
      ? "https://eu.posthog.com"
      : "https://us.posthog.com",
    // Include the defaults option as required by PostHog
    defaults: "2026-08-30",
    // Enables capturing unhandled exceptions via Error Tracking
    capture_exceptions: true,
    // Turn on debug in development mode
    debug: process.env.NODE_ENV === "development",
  });

  identifyClerkUser();
} else if (process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}
