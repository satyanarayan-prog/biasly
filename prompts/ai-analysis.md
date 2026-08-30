# Goal: Implement AI Article Analysis Pipeline

Establish the AI-powered news analysis pipeline triggered by `POST /api/analyze`. This endpoint will process articles that do not have any saved analysis. For each article, it will call the Vercel AI SDK to generate a structured analysis including summary, sentiment, bias percentages/label, confidence, framing notes, loaded terms, and a disclaimer, and then persist the results in Supabase under `article_analyses` and update the article's `analyzed_at` timestamp.

## Skills Read
- `.agents/skills/supabase`
- `.agents/skills/ai-sdk`

## Existing Code Inspected
- `package.json` - dependencies, package manager
- `lib/supabase/client.ts` - exports `supabase` and `supabaseAdmin` / `getSupabaseAdmin()`.
- `lib/supabase/queries/articles.ts` - implements `getPendingArticles` and `saveArticleAnalysis` (and marks `analyzed_at` timestamp on completion).
- `lib/supabase/queries/logs.ts` - implements `writeLog`.
- `lib/auth/admin-auth.ts` - contains `validateAdminSecret` checking custom headers.
- `supabase/schema.sql` - defines the `articles` and `article_analyses` table schemas, and constraints.

## Decisions or Assumptions
- **Dependencies**: Install `ai`, `@ai-sdk/google`, and `zod` to enable structured LLM outputs using the Vercel AI SDK.
- **Model**: Default to `gemini-2.5-flash` (or allow configurable model override) from the `@ai-sdk/google` provider.
- **Structured Output**: Use Vercel AI SDK's `generateObject` with a Zod schema matching the database constraints.
- **Percentages Check**: The sum of `left_percentage`, `center_percentage`, and `right_percentage` must equal exactly 100.
- **Derived Bias Score**: Compute `bias_score` as `(right_percentage - left_percentage) / 100` before saving.
- **Admin Secret Header**: Require `x-biasly-admin-secret` (or fallback checking) to validate admin actions, rejecting with `401` if invalid.
- **Batching**: Allow configurable batch sizes to avoid API timeouts.
- **Pending-analysis check**: Match the exact behavior: left join `articles` to `article_analyses` (which `getPendingArticles` already does by returning articles with no associated analysis row).
- **Error Handling**: If the AI output is invalid or fails, retry once. If it fails a second time, log the failure and mark the article as failed (or skip it) without writing invalid data.

## Files Likely to Change
- `package.json` [MODIFY] - Add `ai`, `@ai-sdk/google`, and `zod` to dependencies.
- `lib/pipeline/analyze.ts` [NEW] - The AI analysis pipeline engine orchestrating the batch runs, LLM calling, validation, and storage.
- `app/api/analyze/route.ts` [NEW] - API route for manual analysis triggering.

## Implementation Requirements

1. **Package Installation**:
   - Run `npm install ai @ai-sdk/google zod` to add Vercel AI SDK, Google provider, and Zod validator.

2. **AI Analysis Engine (`lib/pipeline/analyze.ts`)**:
   - Export an orchestrator function `runAnalysis(options: { limit?: number; batchSize?: number })`.
   - Retrieve pending articles using `getPendingArticles(limit)`.
   - Iterate over articles in batches (default batch size of 5 or 10):
     - For each article:
       - Formulate a detailed prompt passing the article title and raw body text.
       - Use Vercel AI SDK `generateObject` with a Zod schema to enforce:
         - `summary`: string (neutral summary)
         - `sentiment_score`: number between -1 and 1
         - `sentiment_label`: "positive" | "neutral" | "negative"
         - `bias_label`: "left" | "center" | "right" | "mixed" | "unclear"
         - `left_percentage`: integer from 0 to 100
         - `center_percentage`: integer from 0 to 100
         - `right_percentage`: integer from 0 to 100
         - `confidence`: number from 0 to 1
         - `framing_notes`: string (political framing evidence notes)
         - `loaded_terms`: array of strings
         - `disclaimer`: string (estimated disclaimer)
       - The system prompt should instruct the LLM to base findings on article text evidence only, treat framing as AI-estimated, and ensure percentages sum to 100.
       - Validate that percentages sum to 100 in code. If validation fails or API throws, perform a single retry.
       - If successful, calculate the derived `bias_score = (right_percentage - left_percentage) / 100`.
       - Persist the analysis via `saveArticleAnalysis` (which writes to `article_analyses` and updates the article's `analyzed_at` timestamp).
       - Maintain counts of: analyzed, skipped, failed.
       - Log progress messages in real-time to the console and to `logs` via `writeLog` (e.g. starting analysis, batch progress, final summary).

3. **API Endpoint (`app/api/analyze/route.ts`)**:
   - Accept `POST` requests.
   - Require authentication header `x-biasly-admin-secret` (or fallback checked by `validateAdminSecret`). Reject with `401` if invalid.
   - Parse request body for optional `limit` and `batchSize` parameters.
   - Trigger `runAnalysis` and return a JSON summary of the run:
     - `status`: 'success' | 'failed'
     - `totalProcessed`: number
     - `totalFailed`: number
     - `totalSkipped`: number
     - `durationMs`: number

## Security Requirements
- Reject requests with missing or wrong secrets with `401`.
- Never expose the `GOOGLE_GENERATIVE_AI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` to client-side bundles.

## Acceptance Criteria
- Triggering `POST /api/analyze` successfully processes pending articles, calling Gemini and validating responses.
- Database records in `article_analyses` are correctly populated with Zod-validated data.
- The `articles.analyzed_at` timestamp is updated for successfully analyzed articles.
- The pipeline handles retry states and logs progress and summary in `logs` table.

## Checks to Run
- `npm run typecheck` or `npm run build` to verify there are no compilation errors.
- Check that `analyzed_at IS NOT NULL` articles have corresponding `article_analyses` entries.

## Exact Manual Test Steps Expected After Implementation
- Ensure there are unanalyzed articles in the database.
- Start the dev server: `npm run dev`
- Run the curl command:
  ```bash
  curl -X POST http://localhost:3000/api/analyze \
    -H "Content-Type: application/json" \
    -H "x-biasly-admin-secret: Mybiaslyadminpassword_1" \
    -d '{"limit": 3}'
  ```
- Verify the API response contains statistics of successfully processed articles.
- Check database records in `article_analyses` and `logs` tables.
