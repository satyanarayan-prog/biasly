# Implementation Prompt: Complete pgvector Manual-Test Support

## Goal

Finish the pgvector Related Articles feature with an idempotent, isolated SQL setup script and a copy-safe PowerShell manual-test workflow. The workflow must prove full analysis-plus-embedding, embedding-only backfill, and stored related-article rendering.

## Skills Read

- `.agents/skills/supabase` — database change, pgvector, security, verification, and migration guidance.
- `.agents/skills/ai-sdk` — installed AI SDK embedding API conventions.
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` — server-only module boundary.
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` — route-handler conventions.

## Existing Code Inspected

- `supabase/schema.sql` — contains the base schema plus the pgvector extension, embedding column, index, and similarity RPC. Running the entire file on an initialized project repeats existing policies and fails.
- `lib/pipeline/analyze.ts` — generates a 1536-dimensional Gemini embedding; detects embedding-only backfill work; logs batch summaries.
- `lib/supabase/queries/articles.ts` — detects missing analysis/embedding states, saves embeddings, and calls the service-only related-articles RPC.
- `app/api/analyze/route.ts` — `POST /api/analyze`, protected by `x-biasly-admin-secret` and `BIASLY_ADMIN_SECRET`.
- `app/article/page.tsx` — renders stored related articles at `/article?id=<uuid>` only when an embedding is present.
- `.env.example` — canonical environment-variable names.

## Decisions and Assumptions

- Keep the established project interfaces: `POST /api/analyze`, `x-biasly-admin-secret`, `BIASLY_ADMIN_SECRET`, and `/article?id=<article-id>`. Do not add the screenshot’s incompatible `x-SKEW-admin-secret` header or `/news/<article-id>` route.
- Add a dedicated idempotent `supabase/pgvector.sql` setup script so the user never needs to rerun base table/policy DDL when enabling vectors on an existing project.
- Retain the same pgvector schema statements in `supabase/schema.sql` as the desired full schema state, and make the dedicated script the only SQL file referenced in manual test steps.
- Use `curl.exe` and a PowerShell environment variable in instructions; `curl` is an alias on Windows and `.env.local` values are not automatically exported to the shell.
- Do not expose the literal admin secret in documentation, browser code, logs, or API responses.

## Files Likely to Change

- `supabase/pgvector.sql` — new, idempotent pgvector setup script containing only extension, column, index, RPC, and function privilege statements.
- `lib/pipeline/analyze.ts` — make successful full-analysis and embedding-backfill console messages explicit and easy to verify.
- `prompts/pgvector-related-articles.md` — replace ambiguous test notes with the final PowerShell-safe workflow and dedicated SQL script reference.
- `README.md` — add a concise pgvector setup and manual-test section only if the existing README is the project’s user-facing setup guide.

## Implementation Requirements

1. Create `supabase/pgvector.sql` containing only idempotent pgvector migration SQL:
   - enable `vector` in the `extensions` schema without a pinned version;
   - add `article_analyses.embedding extensions.vector(1536)` if missing;
   - create the partial IVFFlat cosine index if missing;
   - create/replace `public.match_related_articles` as `SECURITY INVOKER`;
   - revoke public execution and grant execution only to `service_role`.
2. Do not copy tables, policies, seed data, or base schema creation into this setup script.
3. Keep full analysis and embedding server-side. A full-analysis success log must clearly say that analysis and embedding were saved. A backfill success log must clearly say that only the embedding was backfilled.
4. Preserve current pending semantics:
   - no analysis row → generate structured analysis plus embedding;
   - analysis row with null embedding → generate only embedding;
   - existing non-null embedding → skip.
5. Update manual test instructions to include these exact stages:
   - run `supabase/pgvector.sql` in Supabase SQL Editor;
   - run `npm run dev` and keep its terminal visible;
   - set `$env:BIASLY_ADMIN_SECRET` in the second PowerShell terminal without printing it;
   - call `curl.exe -X POST http://localhost:3000/api/analyze` with an empty JSON body and the required `x-biasly-admin-secret` header;
   - verify non-null embeddings and `analyzed_at` with a SQL query;
   - select one analyzed article id, set its embedding to `NULL`, rerun analysis, and verify the same row is re-embedded without a full-analysis log;
   - open `http://localhost:3000/article?id=<article-id>` in the browser and verify up to five stored related articles, excluding the current article.
6. Explain that no Related Articles section is expected unless at least two analyzed articles have embeddings.

## Security Requirements

- Never include a real secret in a prompt, SQL file, README, logs, or browser-visible code.
- Keep the RPC `SECURITY INVOKER`; do not grant it to `anon`, `authenticated`, or `PUBLIC`.
- Do not expose embeddings to the browser or add client-side model/database calls.

## Acceptance Criteria

- Running `supabase/pgvector.sql` on the existing database does not encounter duplicate policy errors.
- `POST /api/analyze` with `{}` can process all pending work and emits distinguishable full-analysis vs. embedding-backfill logs.
- The supplied SQL verification returns a positive embedding count after a successful run and shows `analyzed_at` populated for embedded articles.
- After setting one existing embedding to `NULL`, a second API run restores it without triggering the structured-analysis model for that article.
- `/article?id=<article-id>` renders real database-backed related articles when at least two embeddings exist, and omits the section otherwise.

## Checks to Run

1. `npm run typecheck`
2. `npm run lint`
3. `npm run build`
4. Run a read-only Supabase verification query after the dedicated setup SQL is applied.

## Exact Manual Test Steps Expected After Implementation

1. In Supabase Dashboard → SQL Editor, run the complete contents of `supabase/pgvector.sql` once.
2. In the project root, start the server:

   ```powershell
   npm run dev
   ```

3. In a second PowerShell terminal, set the secret for that terminal only, then trigger all pending analysis/embedding work:

   ```powershell
   $env:BIASLY_ADMIN_SECRET = "<your BIASLY_ADMIN_SECRET value>"

   curl.exe -X POST http://localhost:3000/api/analyze `
     -H "Content-Type: application/json" `
     -H "x-biasly-admin-secret: $env:BIASLY_ADMIN_SECRET" `
     -d "{}"
   ```

4. Verify completed embeddings in Supabase SQL Editor:

   ```sql
   SELECT
     COUNT(*) FILTER (WHERE aa.embedding IS NOT NULL) AS embedded_analyses,
     COUNT(*) FILTER (WHERE aa.embedding IS NOT NULL AND a.analyzed_at IS NOT NULL) AS embedded_and_analyzed
   FROM article_analyses AS aa
   JOIN articles AS a ON a.id = aa.article_id;
   ```

5. Test embedding-only backfill with one returned `article_id`:

   ```sql
   UPDATE article_analyses
   SET embedding = NULL
   WHERE article_id = '<article-id>'
   RETURNING article_id;
   ```

   Re-run step 3. The dev-server terminal should show an embedding-backfilled message for that id and no full-analysis success message for it.

6. With at least two non-null embeddings, open this in a browser—not PowerShell:

   ```text
   http://localhost:3000/article?id=<article-id>
   ```

   Confirm Related Articles shows up to five stored articles and does not include the current article.
