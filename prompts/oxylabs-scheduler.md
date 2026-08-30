# Goal: Implement Oxylabs Scheduler and Vercel Cron Pipeline

Implement the server-only, automatic hourly news-ingestion pipeline. Oxylabs Scheduler should create and maintain one hourly homepage job per active Supabase source. Vercel Cron should call an internal route at :15 past the hour, process only completed scheduled results through the existing shared scrape-to-insert pipeline, then run AI analysis even if scheduled-result processing fails.

## Skills Read

- `.agents/skills/web-scraper-api/SKILL.md` — this workspace's available Oxylabs Web Scraper API skill, corresponding to the requested `oxylabs-web-scraper` capability.
- `.agents/skills/supabase/SKILL.md` — service-role access, RLS, database change, and verification guidance.

## Existing Code Inspected

- `lib/scraping/oxylabs.ts` — realtime universal HTML fetcher with Oxylabs Basic auth.
- `lib/pipeline/scrape.ts` — shared `processSourceHtml` already extracts homepage links, filters candidates, performs chunked dedupe, scrapes article details, validates content, inserts articles, and tracks a summary.
- `lib/pipeline/analyze.ts` — reusable `runAnalysis` pipeline.
- `lib/supabase/queries/schedules.ts` — existing schedule/run persistence helpers.
- `lib/supabase/queries/sources.ts` — active-source loading.
- `lib/supabase/types.ts` and `supabase/schema.sql` — schedule IDs and job IDs are correctly modeled as text.
- `app/api/scrape/route.ts`, `app/api/analyze/route.ts`, and `lib/auth/admin-auth.ts` — existing route/auth patterns, including an admin-secret inconsistency to correct within the scheduler work.
- `.env.example` — currently lacks documentation for Vercel-injected `CRON_SECRET`.

## Decisions and Assumptions

- Before implementation, consult the current Oxylabs Scheduler documentation at `https://developers.oxylabs.io/products/web-scraper-api/features/scheduler`; the documentation browser returned an unsupported content type during prompt preparation, so re-fetch with a compatible HTTP client and verify every endpoint, payload, response field, and schedule-state request before coding.
- Before implementation, fetch the Supabase changelog and relevant current database/API documentation as required by the Supabase skill.
- The requested `.agents/skills/oxylabs-web-scraper/SKILL.md` does not exist in this checkout; use the available `.agents/skills/web-scraper-api/SKILL.md` instead.
- Scheduler processing must call `processSourceHtml` with finished scheduler homepage HTML. Do not reimplement parsing, validation, cleanup, dedupe, insertion, or summary logic.
- Preserve full 64-bit Oxylabs IDs as strings: extract every `schedule_id` and job `id` from raw response text before calling `JSON.parse`; never receive them as JavaScript numbers.
- Process only runs where `result_status === "done"`, retrieved through `/schedules/{id}/runs`; never use the flat `/jobs` response to decide readiness.
- Keep job processing idempotent by recording every discovered job in `oxylabs_schedule_runs` and skipping rows whose `processed_at` is already set. Mark a run processed only after its homepage result has been passed through the pipeline, including a completed-with-errors summary.
- This is a route/config/server-module change, so build verification is required.

## Files Likely to Change

- `lib/scraping/oxylabs.ts` — add typed, server-only scheduler API helpers that preserve opaque IDs.
- `lib/pipeline/scheduled-results.ts` (new) — fetch completed scheduler runs/results and hand homepage HTML to `processSourceHtml`.
- `lib/pipeline/schedules.ts` (new) — synchronize active source schedules and deactivate orphaned Oxylabs schedules.
- `lib/supabase/queries/schedules.ts` — add idempotent lookup/upsert/update helpers as needed.
- `lib/supabase/types.ts` — add narrow scheduler result/pipeline types only if required.
- `app/api/oxylabs/schedules/route.ts` (new) — protected `POST` sync and read-only `GET` list.
- `app/api/oxylabs/scheduled-results/process/route.ts` (new) — protected manual processing endpoint.
- `app/api/oxylabs/runs/route.ts` (new) — read-only stored-run endpoint if needed for status visibility.
- `app/api/cron/pipeline/route.ts` (new) — internal GET endpoint chaining scheduled-result processing then analysis.
- `lib/auth/admin-auth.ts` and possibly `app/api/scrape/route.ts` — use only `BIASLY_ADMIN_SECRET` and the `x-biasly-admin-secret` header for action routes.
- `vercel.json` (new) — configure `GET /api/cron/pipeline` for `15 * * * *`.
- `.env.example` — document `CRON_SECRET` as Vercel-injected and do not add it to `.env.local`.
- `supabase/schema.sql` — only if a necessary idempotency/index addition is identified; update type definitions and provide matching Dashboard SQL.

## Implementation Requirements

1. First inspect active `sources` in Supabase and show the available source names. Scheduler sync must load active source homepage URLs from Supabase only; never hardcode sources or scrape sub-endpoints.
2. Add an Oxylabs Scheduler client using Basic auth and current documented endpoints. Keep the realtime detail-page fetcher separate from Scheduler operations.
3. Implement `POST /api/oxylabs/schedules`:
   - Require `x-biasly-admin-secret` and validate it against `BIASLY_ADMIN_SECRET` with timing-safe comparison.
   - Create one hourly scheduler entry per active source without duplicating already stored source schedules.
   - Store each exact string schedule ID in `oxylabs_schedules`.
   - After any creation, list all Oxylabs schedules and deactivate every remote schedule not represented in `oxylabs_schedules`, using the Scheduler state endpoint verified from the current docs.
   - Return a typed sync summary.
4. Implement `GET /api/oxylabs/schedules` and, if included, `GET /api/oxylabs/runs` as read-only status endpoints. Do not require the admin header unless current project access policy explicitly calls for it.
5. Implement `POST /api/oxylabs/scheduled-results/process`:
   - Require the shared admin header.
   - Sync schedules before processing.
   - For each stored schedule, read `/runs`, record unseen job IDs/statuses, and process only `done` jobs that were not previously processed.
   - Fetch the completed homepage result using the documented result endpoint, obtain its HTML, and call `processSourceHtml(source, homepageHtml, 5, summary)`.
   - Never persist a homepage result as an article, and do not live-fetch the homepage during this path.
   - Persist safe run status and `processed_at`, include source/run context in logs, and return an aggregated scrape summary.
6. Implement `GET /api/cron/pipeline` with Node.js runtime and force-dynamic behavior:
   - In production, require the incoming `Authorization: Bearer <CRON_SECRET>` value Vercel sends. Return 401 for a missing/wrong secret.
   - In local development only, skip the Cron secret check so it can be manually tested.
   - Run scheduled result processing, catch/log its failure, then always call `runAnalysis()` so older pending articles are also processed.
   - Return separate scheduler and analysis outcomes; do not expose credentials, raw HTML, or secrets.
7. Add `vercel.json` with one hourly cron: `{ "path": "/api/cron/pipeline", "schedule": "15 * * * *" }`.
8. Ensure neat server-side console logs and persisted `logs` entries cover schedule sync, orphan deactivation, discovered/ignored/processed jobs, per-source processing, failures, and final summaries.
9. Preserve the existing scrape-to-insert rules: visible homepage-card links only, non-article rejection, URL checks in chunks of 15 or fewer, article content gate, append-only inserts, and grouped rejection reasons.

## Security Requirements

- Use `OXY_WSA_USERNAME`, `OXY_WSA_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY`, Google credentials, `BIASLY_ADMIN_SECRET`, and `CRON_SECRET` only in server modules.
- Never include credentials or raw scheduler HTML in API responses/log payloads.
- All mutate/start routes use only `x-biasly-admin-secret` with `BIASLY_ADMIN_SECRET`; reject invalid requests with 401.
- Cron accepts only Vercel's bearer secret in production. Do not expose or add `CRON_SECRET` to `.env.local`.
- Retain RLS and service-role-only mutation behavior for schedule/run tables.

## Acceptance Criteria

- A protected schedule-sync call creates and stores exactly one hourly Oxylabs schedule for each active source.
- IDs retain their original digits end-to-end, including values above `Number.MAX_SAFE_INTEGER`.
- Obsolete remote schedules are deactivated after sync.
- Manual scheduled-result processing uses only completed `/runs` records and reuses the shared pipeline, inserting no homepage/listing pages as articles.
- Re-running processing does not duplicate completed run handling or articles.
- Vercel Cron is configured for :15 past each hour and runs scheduler processing followed by analysis, even if the first step fails.
- Local Cron testing works without `CRON_SECRET`; production requests without Vercel's correct bearer secret return 401.
- `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## Checks to Run

1. `npm run typecheck`
2. `npm run lint`
3. `npm run build`
4. With configured server-only environment variables, exercise schedule sync, list, manual processing, and local Cron endpoints; verify `oxylabs_schedules`, `oxylabs_schedule_runs`, `articles`, `article_analyses`, and `logs` in Supabase.

## Exact Manual Test Steps Expected After Implementation

1. Ensure `.env.local` has server credentials including `BIASLY_ADMIN_SECRET`, but does **not** include `CRON_SECRET`.
2. Start the app and keep the terminal visible for pipeline logs:

   ```powershell
   npm run dev
   ```

3. Synchronize active-source schedules:

   ```powershell
   curl.exe -X POST http://localhost:3000/api/oxylabs/schedules -H "x-biasly-admin-secret: $env:BIASLY_ADMIN_SECRET"
   ```

4. List stored schedules:

   ```powershell
   curl.exe http://localhost:3000/api/oxylabs/schedules
   ```

5. After Oxylabs has completed a scheduled run, process its results on demand:

   ```powershell
   curl.exe -X POST http://localhost:3000/api/oxylabs/scheduled-results/process -H "x-biasly-admin-secret: $env:BIASLY_ADMIN_SECRET"
   ```

6. Test the local Cron chain (the local environment intentionally bypasses the Cron secret check):

   ```powershell
   curl.exe http://localhost:3000/api/cron/pipeline
   ```

7. Inspect the dev-server output and Supabase `logs`, `oxylabs_schedules`, `oxylabs_schedule_runs`, `articles`, and `article_analyses` tables. Deploy to Vercel to validate the production cron authentication and hourly invocation.
