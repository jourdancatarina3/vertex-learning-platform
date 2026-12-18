# PostHog Self-driving setup report

## Summary

PostHog Self-driving is now configured for project 796757 (Vertex). Session Replay, Error Tracking and Support are switched on. Six signal sources are enabled. A four-scout built-in troop, three custom scouts and two Replay Vision scanners are armed. Findings will start appearing in your inbox at https://us.posthog.com/project/796757/inbox within about 30 minutes.

No repo files were changed by this run. The only file written is this report. The `.claude/skills/` folder also gained the installed setup skills.

## AI data processing

Approved (enforced by the wizard before the run).

## GitHub

Connected before the run started (verified by the wizard). No GitHub Issues source was requested.

## Products enabled

| Product | Result | Notes |
|---|---|---|
| Session Replay | enabled | The repo's `posthog.init` in `instrumentation-client.ts` does not set `disable_session_recording`, so the server flip takes effect. |
| Error Tracking | enabled | `capture_exceptions: true` is set in the init, and `app/global-error.tsx` calls `captureException`. |
| Support (Conversations) | enabled | See follow-ups: tickets only arrive once an inbound channel is connected. |

## Signal sources

| Source | Action |
|---|---|
| `health_checks` / `health_issue` | enabled (always on) |
| `error_tracking` / `issue_created` | enabled |
| `error_tracking` / `issue_reopened` | enabled |
| `error_tracking` / `issue_spiking` | enabled |
| `conversations` / `ticket` | enabled (idle until a channel is connected) |
| `logs` / `alert_state_change` | enabled (the repo exports logs through `lib/posthog-logs.ts`) |
| `signals_scout` / `cross_source_issue` | on by default, no row needed |
| `endpoints` pair | skipped: the endpoints probe lacked the `endpoint:read` scope, so usage is unknown |
| `session_replay` / `replay_vision` | no row by design. Replay Vision scanners cover this. |

## Connected tools

You picked none of the issue trackers, error trackers, support desks or other tools. All were skipped (not used), and no responders were created.

## Scout troop

The project profile was not built yet (404), so I ranked usage from repo evidence. The project had no events in the last 30 days.

| Scout | State | Why |
|---|---|---|
| `signals-scout-general` | enabled | Cross-product correlations. Always on. |
| `signals-scout-logs` | enabled | The app exports structured logs to PostHog Logs. |
| `signals-scout-web-analytics` | enabled | Public Next.js site with pageview traffic. |
| `signals-scout-product-analytics` | enabled | The app's engagement events (search, lesson and course clicks) are meant to feed funnels. |
| `signals-scout-inbox-validation`, `signals-scout-dreaming` | on (operational) | They run the system itself, outside the ten-scout limit. Left as the server seeded them. |
| `signals-scout-error-tracking` | disabled | Covered by the error tracking source. |
| `signals-scout-session-replay` | disabled | Covered by the Replay Vision scanners. |
| All other built-ins (24) | disabled | No evidence the surface is used. Turn them on from the inbox if you adopt the product: feature flags, experiments, surveys, revenue, AI observability, CSP, data pipelines, anomaly detection and so on. |

Run budget (read from `scout-metadata-get`): 100 runs a day, 0 used today, up to 3 runs per tick. The enabled-scout cap is 250, so there was no slot constraint. Seven non-operational scouts are enabled, under the ceiling of ten. No announcement banner was returned.

## Custom scouts

You approved all three. Each is enabled, runs daily, and files reports to the inbox.

| Scout | Watches | What makes it speak up | Why nothing built-in covers it |
|---|---|---|---|
| `signals-scout-vertex-search` | The home-page search box (`search_submitted`) and whether searches lead to lesson or course clicks. | Submissions fall while home-page traffic holds, or search-to-click follow-through collapses. | Product analytics only reads saved funnels, and none exist. The general scout is broad. Search is Vertex's core feature. |
| `signals-scout-vertex-catalog-health` | The `course catalog loaded` (`skipped_count`) and `course not found` log lines from `lib/courses.ts`. | Courses are skipped for incomplete CMS data, the catalog collapses, or many users hit the same missing slug. | The Logs scout sees volume and pattern shifts but does not know a skipped course is a content problem. This overlaps partly. |
| `signals-scout-vertex-learning-funnel` | `lesson_clicked`, `course_module_toggled` and course page views. | Lesson clicks stop becoming lesson page views (for example a 404), or outline engagement drops. | Web analytics watches channels and landing pages, not the in-course journey. |

Surfaces considered and ruled out:
- **Progress tracking, video playback and transcript ingestion:** no events or logs exist yet, so a scout would have nothing to read.
- **Clerk sign-in:** no events yet.

Noise escape hatch: set `emit: false` on a scout's config in PostHog to switch it to dry-run. These scouts read events that may not have data yet. They close out cheaply until traffic arrives.

## Replay Vision scanners

A scanner is an LLM that watches individual session recordings on a schedule and pushes what it finds to the inbox. These are the only things in this setup that spend Replay Vision quota. Findings arrive at half weight, so they need corroboration before they are promoted into a report. The project has no recordings yet, so both scanners are armed and start working the day recordings begin. Both use `free_only: true` (they pause if the organization's free credits run out). Volume was unknown, so I did not size the sampling rate. Re-run setup once recordings arrive to size them to real traffic.

| Scanner | Created | Query scope | Sampling | Estimate |
|---|---|---|---|---|
| Vertex course browsing breakage (`01a28350-0449-73c7-9713-3794547c50ab`) | created | Pages: `/courses…` and `/search…` (catalog, course pages, search). The lesson page doesn't exist yet. | 0.5 | 0 credits/month (no recordings yet) |
| Vertex learner frustration (`01a28350-1939-755f-9e99-aee712c59ea2`) | created | Sessions with a `$rageclick` event | 1.0 | 0 credits/month (no recordings yet) |

The queries were not checked against real sessions, because none exist. Rate scanner results thumbs up or down in PostHog to teach them.

## Follow-ups

- [ ] **Session Replay is newly enabled.** Recordings start with the next real session. Confirm they appear at https://us.posthog.com/project/796757/replay.
- [ ] **Connect a Support channel** (email, inbox or Slack) in PostHog so Conversations produces tickets. The source is already enabled.
- [ ] **Lesson-page scope for the breakage scanner.** When the lesson route ships, add its path to the scanner's page scope.
- [ ] **Re-run this setup after traffic arrives** so scanner sampling and the scout set reflect real usage.
- [ ] **Endpoints:** the MCP connection lacked the `endpoint:read` scope, so I did not probe or enable the endpoints sources. Re-authorize the connection and enable them if you use PostHog Endpoints.
- [ ] **Connected tools:** none picked. To add Linear, GitHub Issues, Zendesk and others later, use https://us.posthog.com/project/796757/pipeline/new/source.
- [ ] **Disabled scouts:** enable `feature-flags`, `experiments`, `surveys`, `ai-observability` and others from the inbox if you adopt those products.

## What happens next

The scout coordinator picks up the new configs within about 30 minutes. Scout runs draw from the project's daily budget (100 runs a day, read from this project). Findings cluster into reports in the inbox at https://us.posthog.com/project/796757/inbox, and actionable ones can start coding tasks. This work is billed to your PostHog organization, and the organization's Self-driving billing limit caps it. See https://us.posthog.com/organization/billing for your organization's terms.
