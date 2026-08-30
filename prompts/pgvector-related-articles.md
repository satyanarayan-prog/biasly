# Implementation Prompt: pgvector Embeddings and Related Articles

## Goal

Add pgvector-backed related-article recommendations to biasly. Enable the `vector` extension, store a 1536-dimension embedding for each article analysis, extend the server-only AI pipeline to generate Gemini embeddings, and replace the hard-coded Related Stories cards on the article details page with up to five stored, cosine-similar articles.

## Skills Read

- `.agents/skills/supabase` — current pgvector extension, vector-column, vector-index, RPC, security, and migration guidance.
- `.agents/skills/ai-sdk` — the installed AI SDK v6 embedding API and Google provider support.
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` — server/client boundaries.
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` — route-handler conventions.
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md` — current App Router conventions.

## Existing Code Inspected

- `supabase/schema.sql` — current source, article, analysis, log, and RLS definitions.
- `lib/supabase/types.ts` — hand-authored Supabase row and insert types.
- `lib/supabase/queries/articles.ts` — article reads, pending-analysis lookup, and analysis persistence.
- `lib/pipeline/analyze.ts` — `generateObject` analysis pipeline, retry policy, batching, and logs.
- `app/api/analyze/route.ts` — protected manual analysis endpoint.
- `app/article/page.tsx` — server-rendered article details UI; presently uses an in-memory `relatedStories` list.
- `lib/supabase/client.ts` — public and service-role Supabase clients.
- Installed `ai@6.0.272` and `@ai-sdk/google@3.0.119` documentation/source — use `embed({ model: google.embedding(...), value })`.

## Decisions and Assumptions

- Use `gemini-embedding-001` with Google `outputDimensionality: 1536`, because the model's default output is 3072 dimensions while the required database column is `vector(1536)`. Validate the returned vector length before saving.
- Embed a stable article representation (title plus the existing cleaned/truncated article text) server-side only. Do not expose embedding vectors, Google credentials, service-role credentials, or AI calls to the browser.
- Keep the existing structured analysis generation and current single explicit retry behavior. A newly pending article receives both a validated analysis and an embedding; no `analyzed_at` update occurs until both are stored successfully.
- Treat an article with no `article_analyses` row as requiring full analysis plus embedding. Treat an article with an existing analysis whose `embedding` is `NULL` as embedding-backfill only; do not call the analysis model again.
- pgvector distance operators are not directly expressible through `supabase-js`/PostgREST. Define a narrow, `SECURITY INVOKER` SQL RPC that joins `article_analyses`, `articles`, and `sources`, filters to analyzed non-null vectors, excludes the current article, orders directly by `embedding <=> query_embedding`, and returns at most five related article display fields. Call it with the service-role client from `getRelatedArticles(articleId, embedding)`.
- Use the required IVFFlat cosine index (`vector_cosine_ops`). It is an approximate index; the exact RPC order expression is maintained so Postgres can use it. Create/rebuild it after embeddings are populated if the dashboard workflow requires better recall.
- The present article route remains `/article?id=<uuid>`; related cards must use that real article id and no fallback/hard-coded story data.
- No new packages or environment variables are needed. Update `.env.example` only if an implementation discovery proves one is necessary.

## Files Likely to Change

- `supabase/schema.sql` — enable `vector`, add `article_analyses.embedding`, add the IVFFlat index, and define the related-article RPC.
- `lib/supabase/types.ts` — add nullable `embedding: number[] | null` and any focused related-article result type.
- `lib/supabase/queries/articles.ts` — distinguish full-analysis from embedding-backfill work, save embedding safely, and add `getRelatedArticles(articleId, embedding)` using the service-role RPC.
- `lib/pipeline/analyze.ts` — generate and validate 1536-dimension Gemini embeddings; preserve logging, batching, retry behavior, and only set `analyzed_at` after all required data is saved.
- `app/article/page.tsx` — load related articles for the current analyzed article and render a responsive Related Articles section from DB data, or omit it when no embedding/results exist.
- `.env.example` — only if required to keep it synchronized with an actual variable change (not expected).

## Implementation Requirements

### Database and migration SQL

1. Add idempotent SQL to `supabase/schema.sql`:
   - `CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;` (no extension version pin).
   - `ALTER TABLE article_analyses ADD COLUMN IF NOT EXISTS embedding extensions.vector(1536);`.
   - an IVFFlat cosine index on non-null embeddings, using `vector_cosine_ops` and an intentional list configuration suitable for the initial dataset.
   - a typed `public.match_related_articles(...)` function that implements the server-side joined cosine search described above. Keep it `SECURITY INVOKER`, deterministic, and limited to five records; do not use `SECURITY DEFINER`.
2. Include the exact ALTER/index/function SQL in the implementation handoff so it can be run through Supabase Dashboard → SQL Editor before embedding tests. Confirm the `vector` extension is enabled in Dashboard → Database → Extensions.
3. Do not change existing RLS policies or grant broader browser access. The public UI continues reading only approved stored article/analysis data.

### Analysis and embedding pipeline

1. Use the installed AI SDK v6 API: `embed` from `ai` with `google.embedding("gemini-embedding-001")`; do not use the deprecated `textEmbedding` aliases.
2. Generate a 1536-dimension embedding via Google provider options, verify every element is finite, and reject a wrong-length vector before any database update.
3. For full work, call structured analysis and embedding generation (concurrently only if error and retry semantics remain clear), validate the analysis Zod schema, derive `bias_score`, and persist both analysis and embedding before setting `articles.analyzed_at`.
4. For embedding-only backfill, read the existing analysis row, generate/store only the embedding, and ensure `analyzed_at` is set once a complete analysis plus embedding exists.
5. Preserve `POST /api/analyze`, its strict JSON request validation, `x-biasly-admin-secret` protection, server-only execution, batch looping, and run/batch console and database logs. Add clear counts for full analyses and embedding backfills without breaking the existing response shape.
6. On invalid AI output or embedding failure, retry once at the pipeline level and log the failed article; never save invalid analysis or a malformed vector.

### Related-articles query and UI

1. Add `getRelatedArticles(articleId, embedding)` to `lib/supabase/queries/articles.ts`; use the service-role client and the RPC. The returned records must include enough stored data for a card: article id, title, image URL, published date, optional category/region, and source name.
2. In `app/article/page.tsx`, request related articles only after a resolved article has a non-null analysis embedding. Return no section when the current article has no embedding or the query returns no rows.
3. Replace the hard-coded array with up to five actual related records. Each card links to `/article?id=<related-id>`, shows the stored image (with the existing neutral fallback only if unavailable), title, source/category metadata, and formatted date/read time. Do not calculate similarity in the browser or display invented content.
4. Preserve the page’s visual language: a border-top section, `text-h2` heading, white rounded cards, the existing spacing/colors/shadow tokens, a two-column grid from `sm` upward, and a single-column responsive mobile layout. Avoid horizontal overflow and do not alter unrelated header/sidebar/newsletter UI.

## Security Requirements

- Keep `GOOGLE_GENERATIVE_AI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` inside `server-only` modules and server components/route handlers.
- Never return embeddings to browser code; return only fields required for the Related Articles display.
- Do not weaken RLS, use `SECURITY DEFINER`, add client write access, or move pipeline work into the UI.
- Maintain the action-route admin-secret validation exactly; malformed requests remain safe 400/401 responses.

## Acceptance Criteria

- The dashboard SQL enables pgvector and adds a nullable `extensions.vector(1536)` embedding column plus a cosine IVFFlat index.
- Full `/api/analyze` runs save valid analysis and a 1536-number embedding; `analyzed_at` is only set after both persist.
- Existing analysis rows with missing embeddings are backfilled without repeating analysis generation.
- `getRelatedArticles` uses stored embeddings and cosine distance, excludes the current article, returns no more than five analyzed candidates, and uses service-role access.
- `/article?id=<uuid>` displays only real related articles from Supabase, links to their real IDs, and hides the section when the current article lacks an embedding.
- No secrets/vectors are exposed to client code, and TypeScript, lint, and production build checks pass.

## Checks to Run

1. Run the new SQL in Supabase Dashboard → SQL Editor, then verify:
   - `SELECT extname FROM pg_extension WHERE extname = 'vector';`
   - `SELECT column_name, udt_name FROM information_schema.columns WHERE table_name = 'article_analyses' AND column_name = 'embedding';`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run build`

## Exact Manual Test Steps Expected After Implementation

1. Run the complete dedicated `supabase/pgvector.sql` script in Supabase Dashboard → SQL Editor. Do not rerun the full base `supabase/schema.sql` against an initialized project.
2. Start the app from the project root:

   ```powershell
   npm run dev
   ```

3. In a second PowerShell terminal, backfill/analyze a small batch. Replace the placeholder with the local `BIASLY_ADMIN_SECRET` value:

   ```powershell
   $env:BIASLY_ADMIN_SECRET = "<your BIASLY_ADMIN_SECRET value>"

   curl.exe -X POST http://localhost:3000/api/analyze `
     -H "Content-Type: application/json" `
     -H "x-biasly-admin-secret: $env:BIASLY_ADMIN_SECRET" `
     -d "{}"
   ```

4. Watch the terminal running `npm run dev` for `saved analysis + embedding` and `embedding backfilled (analysis unchanged)` logs.
5. In Supabase SQL Editor, confirm completed data:

   ```sql
   SELECT a.id, a.analyzed_at, aa.embedding IS NOT NULL AS has_embedding
   FROM articles AS a
   JOIN article_analyses AS aa ON aa.article_id = a.id
   ORDER BY a.analyzed_at DESC
   LIMIT 10;
   ```

6. Open `http://localhost:3000/article?id=<analyzed-article-id>`. Verify the Related Articles section contains at most five stored article cards, none points to the current article, and each link opens its matching detail page. Confirm the section is absent for an article with a null embedding.
