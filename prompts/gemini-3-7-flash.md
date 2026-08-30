# Goal: Use Gemini 3.7 Flash for Article Analysis

Change the existing Gemini article-analysis model from `gemini-2.5-flash` to `gemini-3.7-flash`.

## Skills Read

- `.agents/skills/ai-sdk`

## Existing Code Inspected

- `lib/pipeline/analyze.ts`
- `node_modules/@ai-sdk/google/dist/index.d.ts`

## Decisions and Assumptions

- The installed `@ai-sdk/google@3.0.119` provider explicitly supports `gemini-3.7-flash`.
- Keep the Google provider, API key, request contract, Zod schema, retry behavior, and persistence unchanged.

## Files Likely to Change

- `lib/pipeline/analyze.ts`

## Implementation Requirements

1. Change only the `MODEL` constant to `gemini-3.7-flash`.
2. Ensure saved `article_analyses.model` values use the new model name for future runs.

## Security Requirements

- Keep `GOOGLE_GENERATIVE_AI_API_KEY` server-only.
- Do not alter `BIASLY_ADMIN_SECRET` handling.

## Acceptance Criteria

- New analysis calls invoke `google("gemini-3.7-flash")`.
- Existing `/api/analyze` request and response behavior remains unchanged.

## Checks to Run

- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Manual Test Steps

1. Confirm `.env.local` contains `GOOGLE_GENERATIVE_AI_API_KEY` and `BIASLY_ADMIN_SECRET`.
2. Start `npm run dev`.
3. Trigger one pending article with `POST /api/analyze` and `{ "limit": 1 }`.
4. Confirm the saved analysis row has `model = "gemini-3.7-flash"`.
