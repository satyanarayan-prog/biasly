# Implementation Prompt: Supabase Database and Data Access

## Goal
Implement the Supabase database schema, client wrappers, TypeScript types, and queries for data access in Skew News.

## Skills Read
- `.agents/skills/supabase`
- `.agents/skills/supabase-postgres-best-practices`

## Existing Code Inspected
- `AGENTS.md` (specifically Section 7 "Supabase source of truth", Section 10 "Article storage rules", Section 13 "Article validation", Section 19 "AI analysis", and Section 21 "Joined table filter gotcha").
- `lib/data.ts` (mock data and types).
- `package.json` (installed dependencies).
- `.env.local` (active environment variables).

## Decisions or Assumptions
- **Dependency**: We will install `@supabase/supabase-js`. We will not install `@supabase/ssr` for now as the core API operations and backend/server-component data access only require the standard JS client with service role / anon keys.
- **Client Configuration**: We will instantiate the client with standard checks for both client and admin variants. For Server Components, we will read directly using the clients.
- **RLS Policies**: We will implement RLS on all tables:
  - `sources`, `articles`, `article_analyses`: `SELECT` allowed for all (`TO public`). Write operations restricted (no public policies, so only bypass-RLS service-role can write).
  - `logs`, `oxylabs_schedules`, `oxylabs_schedule_runs`: No public policies, restricted completely to service-role.
- **Large Integer Precision**: `oxylabs_schedule_id` and `job_id` will be stored as `TEXT` in the database to prevent JavaScript `Number.MAX_SAFE_INTEGER` precision loss when fetching or processing them.
- **Vector Embeddings**: Since pgvector is part of Section 20, we will NOT include the `embedding` column in the initial schema, keeping it aligned with the rule: *"The embedding vector(1536) column is added to article_analyses in section 20 after pgvector is enabled. Do not include it in the initial schema."*

## Files Likely to Change
- [NEW] `supabase/schema.sql`
- [NEW] `lib/supabase/client.ts`
- [NEW] `lib/supabase/types.ts`
- [NEW] `lib/supabase/queries/sources.ts`
- [NEW] `lib/supabase/queries/articles.ts`
- [NEW] `lib/supabase/queries/logs.ts`
- [NEW] `lib/supabase/queries/schedules.ts`
- [MODIFY] `package.json`

## Implementation Requirements

### 1. Database Schema (`supabase/schema.sql`)
Create the following tables:
- `sources`:
  - `id` (uuid, default gen_random_uuid(), primary key)
  - `name` (text, not null)
  - `listing_url` (text, not null)
  - `parser_strategy` (text)
  - `active` (boolean, default true, not null)
  - `logo_url` (text)
  - `created_at` (timestamptz, default now(), not null)
- `articles`:
  - `id` (uuid, default gen_random_uuid(), primary key)
  - `source_id` (uuid, references sources(id) on delete cascade, not null)
  - `original_url` (text, unique, not null)
  - `canonical_url` (text, not null)
  - `title` (text, not null)
  - `image_url` (text, not null)
  - `published_date` (timestamptz, not null)
  - `raw_text` (text, not null)
  - `scraped_at` (timestamptz, default now(), not null)
  - `analyzed_at` (timestamptz)
  - `created_at` (timestamptz, default now(), not null)
- `article_analyses`:
  - `id` (uuid, default gen_random_uuid(), primary key)
  - `article_id` (uuid, unique, references articles(id) on delete cascade, not null)
  - `summary` (text, not null)
  - `sentiment_score` (numeric, not null, check between -1 and 1)
  - `sentiment_label` (text, not null, check in ('positive', 'neutral', 'negative'))
  - `bias_score` (numeric, not null, check between -1 and 1)
  - `bias_label` (text, not null, check in ('left', 'center', 'right', 'mixed', 'unclear'))
  - `left_percentage` (integer, not null, check 0-100)
  - `center_percentage` (integer, not null, check 0-100)
  - `right_percentage` (integer, not null, check 0-100)
  - `confidence` (numeric, not null, check 0-1)
  - `framing_notes` (text, not null)
  - `loaded_terms` (jsonb, not null, default '[]'::jsonb)
  - `disclaimer` (text, not null)
  - `model` (text, not null)
  - `created_at` (timestamptz, default now(), not null)
  - Constraint: `left_percentage + center_percentage + right_percentage = 100`
- `logs`:
  - `id` (uuid, default gen_random_uuid(), primary key)
  - `level` (text, not null, check in ('info', 'warn', 'error'))
  - `message` (text, not null)
  - `payload` (jsonb)
  - `created_at` (timestamptz, default now(), not null)
- `oxylabs_schedules`:
  - `id` (uuid, default gen_random_uuid(), primary key)
  - `source_id` (uuid, references sources(id) on delete cascade, not null)
  - `oxylabs_schedule_id` (text, unique, not null)
  - `created_at` (timestamptz, default now(), not null)
- `oxylabs_schedule_runs`:
  - `id` (uuid, default gen_random_uuid(), primary key)
  - `oxylabs_schedule_id` (text, references oxylabs_schedules(oxylabs_schedule_id) on delete cascade, not null)
  - `job_id` (text, unique, not null)
  - `status` (text, not null, check in ('pending', 'done', 'failed'))
  - `created_at` (timestamptz, default now(), not null)
  - `processed_at` (timestamptz)

Enable RLS on all tables. Create public select policies for `sources`, `articles`, `article_analyses`.

### 2. Client Wrapper (`lib/supabase/client.ts`)
- Instantiate `supabase` using `process.env.NEXT_PUBLIC_SUPABASE_URL` and `process.env.NEXT_SUPABASE_PUBLIC_ANON_KEY` or `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Instantiate `supabaseAdmin` using `process.env.NEXT_PUBLIC_SUPABASE_URL` and `process.env.SUPABASE_SERVICE_ROLE_KEY`. Throw if `SUPABASE_SERVICE_ROLE_KEY` is missing when referenced on the server.

### 3. TypeScript Definitions (`lib/supabase/types.ts`)
- Define typed interfaces matching the database columns exactly.

### 4. Query Modules
- `lib/supabase/queries/sources.ts`:
  - `getActiveSources()`: returns active sources.
  - `insertSource()` / `updateSource()`
- `lib/supabase/queries/articles.ts`:
  - `getArticles(limit)`: fetches latest articles joined with analysis.
  - `getArticleById(id)`: fetches detailed article joined with analysis and source.
  - `getPendingArticles()`: LEFT JOIN articles to article_analyses and returns rows where analyses are absent.
  - `insertArticle(data)`: inserts raw articles.
- `lib/supabase/queries/logs.ts`:
  - `writeLog(level, message, payload)`: inserts log entry.

## Security Requirements
- Validate that `SUPABASE_SERVICE_ROLE_KEY` is never exposed to public frontend code.
- Check that RLS is active on all tables.
- Do not write custom SQL functions with `SECURITY DEFINER` unless absolutely necessary (no definer functions needed for this phase).

## Acceptance Criteria
1. The database tables exist and match the requirements.
2. The package `@supabase/supabase-js` is added to package.json.
3. RLS is enabled on all tables; public reads work, public inserts/updates fail with authorization errors.
4. TypeScript compilation succeeds without errors.
5. Service-role functions execute without error.

## Checks to Run
- `npm run typecheck`
- `npm run lint`

## Exact Manual Test Steps
We will run a temporary TypeScript scratch script under `c:\Users\satya\.gemini\antigravity\brain\e9dde063-f1e6-4fb8-bea8-4575c19295b1/scratch/test-db.ts` run via `npx ts-node` to test database operations.

