import "server-only";

import { type Logger, SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

/**
 * Dedicated PostHog log exporter. Only lines emitted through `postHogLog` leave the app;
 * existing console output and loggers are untouched.
 *
 * To also export other logs, route them through `postHogLog`.
 */

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

let provider: LoggerProvider | null = null;
let logger: Logger | null = null;

if (token && host) {
  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "vertex" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });
  // Take the logger from this provider, not the global `logs` API, which can stay a no-op.
  logger = provider.getLogger("vertex-posthog-logs");

  // Flush only at shutdown, with a bounded wait. Never block startup or requests on delivery.
  const flushAtShutdown = () => {
    const done = Promise.race([
      provider?.shutdown() ?? Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]).catch(() => {});
    return done;
  };
  process.once("beforeExit", () => {
    void flushAtShutdown();
  });
  process.once("SIGTERM", () => {
    void flushAtShutdown().finally(() => {
      // Our listener replaces the default exit; only exit ourselves when nothing else handles SIGTERM.
      if (process.listenerCount("SIGTERM") === 0) process.exit(0);
    });
  });
} else if (process.env.NODE_ENV !== "production") {
  const missing = token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
  console.warn(
    `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
  );
}

type Severity = "info" | "warn" | "error";

const SEVERITY: Record<Severity, SeverityNumber> = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
};

/** Emit a structured line to PostHog Logs. No-op when PostHog is not configured. Never throws. */
export function postHogLog(
  severity: Severity,
  body: string,
  attributes: Record<string, string | number | boolean> = {},
) {
  if (!logger) return;
  const timestamp = performance.timeOrigin + performance.now();
  // Emit from a timer: the SDK reads `Date.now()`, which Next.js rejects inside a prerender.
  setTimeout(() => {
    try {
      logger?.emit({
        timestamp,
        body,
        severityNumber: SEVERITY[severity],
        severityText: severity.toUpperCase(),
        attributes,
      });
    } catch {
      // Logging must never break the app's own work.
    }
  }, 0);
}
