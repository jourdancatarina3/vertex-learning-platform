# Implementation prompt: replace the dead SQL injection video and commit the Sanity bump

## Goal

1. The lesson `lesson.practical-web-security-sql-injection` (Practical Web Security → Common Web Vulnerabilities) points at YouTube `AOXMDbc11AE`, which is gone. The oEmbed API returns 404 for it, and the live lesson has no thumbnail because its asset failed to import. Replace it with a working video that teaches the same thing, in the seed files and in `production`.
2. Commit the user's pending `sanity` / `@sanity/vision` 6.28.2 bump (`studio/package.json` and `studio/package-lock.json`).

Out of scope: any other lesson, transcript and chapter ingestion (§9), and web code.

## Skills and docs read

- `AGENTS.md` §7 (one video per lesson URL, chapters first for search), §8, §9 (ingestion needs captions and chapters), §13.
- `sanity-migration`: use repeatable imports and verify after import with count and reference checks (`npm run seed:check`).
- `prompts/seed-sample-content.md`: the seed files are the source of truth, and `seed:check` compares them against the live dataset.

## What I inspected

- **The lesson's key points:** "See how concatenated input changes a query", "Use parameterised queries everywhere", "Limit database privileges to contain the damage". Duration 254 s (the dead video's length), `freePreview: false`.
- **Candidates** (all live by oEmbed, `playableInEmbed: true`, English captions, none already in the seed):

  | id | Title | Length | Chapters |
  |---|---|---|---|
  | `_jKylhJtPmI` | Hacking Websites with SQL Injection (Computerphile, Tom Scott) | 539 s | 7, including "How SQL injection works" 137 s, "Preventing injection attacks" 276 s, "Using prepared statements" 417 s |
  | `ciNHn38EyRc` | Running an SQL Injection Attack (Computerphile, Mike Pound) | 1031 s | 9, mostly attack techniques, with prevention only at 857 s |
  | `wcaiKgQU6VE` | What Is SQL Injection? (Hacksplaining) | 158 s | none |
  | `FHCTfA9cCXs` | SQL Injection Attacks – Explained in 5 Minutes (howtonetwork) | 315 s | none |
  | `2OPVViV-GQk` | SQL Injections are scary!! (NetworkChuck) | 614 s | 10, aimed at attackers, with a sponsor segment |

- The thumbnail `https://i.ytimg.com/vi/_jKylhJtPmI/hqdefault.jpg` returns 200 (`image/jpeg`).
- **Lockfile:** the diff (55+/57−) is only the 6.28.0 → 6.28.2 bump of `sanity` and its packages, plus `@sanity/media-library-types` moving under `sanity/node_modules`. It matches `package.json`.

## Decisions

1. **Use `_jKylhJtPmI`.** Its chapters line up with the lesson's key points: how concatenation is abused, then prepared statements. Search matches chapters first (§7), and it has captions for ingestion (§9). It comes from a reputable educational channel, and its length is inside the seed's range (187–2156 s).
2. **Seed file edits** (the only content change):
   - `seed.ndjson`, this lesson only: `videoUrl` → `https://www.youtube.com/watch?v=_jKylhJtPmI`, `thumbnail._sanityAsset` → `image@https://i.ytimg.com/vi/_jKylhJtPmI/hqdefault.jpg`, `duration` → `539`. Title, notes, key points, pro tip and resources are unchanged, because they still describe the video.
   - `videos.json` `practical-web-security-sql-injection` → `{id: "_jKylhJtPmI", title: "Hacking Websites with SQL Injection - Computerphile", channel: "Computerphile", duration: 539}`, keeping `query`.
   - The edit is made by a short Python script that changes only that line and that key, so the other 140 lines stay byte-identical.
3. **Re-import only this lesson.** Extract its line to a scratch `.ndjson` and run `sanity dataset import <file> production --replace`, which uploads the thumbnail. A full `npm run seed` would do the same thing but re-touch all 141 documents. The course total is derived, so it moves from 7193 s to 7478 s (+285) without further writes.
4. **Commit the bump** as `studio/package.json` plus `studio/package-lock.json` together. Committing one without the other would leave the install inconsistent.

## Files

- `studio/scripts/seed/seed.ndjson`, `studio/scripts/seed/videos.json`, `studio/package.json`, `studio/package-lock.json`.

## Security considerations

- The import uses the developer's CLI login. No token is written anywhere.
- The only data written to `production` is this one lesson document and its new thumbnail asset.

## Actions outside the repo (approved with this prompt)

- `sanity dataset import` of the single lesson into `production` with `--replace`.

## Acceptance criteria

- `npm run seed:check` passes every check, including the live total for Practical Web Security (7478 s).
- A live query for the lesson returns the new `videoUrl`, `duration: 539`, and a non-null `thumbnail.asset`.
- `git diff --stat` for the fix commit shows one changed line in `seed.ndjson` and one changed entry in `videos.json`.
- `git status` is clean afterwards.

## Checks to run

- `studio/`: `npm run typecheck`, `npm run seed:check`, plus the live query above.
- Web: no code changes, so no build.

## Commits

No AI attribution:

1. `fix(studio): replace dead SQL injection lesson video`
2. `chore(studio): bump sanity to 6.28.2`
3. `docs: add SQL injection video fix prompt`

## Manual test steps

1. `cd studio && npm run seed:check`: all `ok`.
2. Studio → Lessons → "SQL injection": the thumbnail shows the Computerphile frame, and Duration is 539.
3. Once the lesson page exists, open `/…/sql-injection?t=417`. The embed starts at "Using prepared statements".

## Implementation notes (added after building)

- Imported the single lesson with `--replace`: 1 document, plus the thumbnail asset uploaded to the Sanity CDN (480×360).
- Live query: `videoUrl` is `…watch?v=_jKylhJtPmI`, `duration` is 539, and the thumbnail resolves. The Practical Web Security total is 7478 s.
- `npm run typecheck` and `npm run seed:check` (all 9 checks) pass.
