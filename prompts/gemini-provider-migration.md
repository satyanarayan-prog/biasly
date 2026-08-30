# Goal: Migrate AI Analysis from OpenAI to Gemini

Replace the OpenAI provider used by the existing AI article analysis pipeline with Google Generative AI (Gemini), while preserving the `/api/analyze` API contract, Zod validation, retry behavior, Supabase persistence, and logs.

## Skills Read

- `.agents/skills/ai-sdk`

## Existing Code Inspected

- `lib/pipeline/analyze.ts` for the current `generateObject` call, model identifier, and retry behavior.
- `package.json` and `package-lock.json` for installed AI SDK packages.
- `.env.example` for server-only configuration.
- `AGENTS.md` and `prompts/ai-analysis.md` for OpenAI-specific project guidance.
- The installed Next.js Route Handlers guide for the unchanged server endpoint convention.

## Decisions and Assumptions

- Use the standard Google Generative AI provider (`@ai-sdk/google`) with a Google AI Studio API key, not the Vertex AI provider.
- Use the AI SDK `google` provider and a Gemini model that supports structured object generation. The selected default will be `gemini-2.5-flash`.
- Use `GOOGLE_GENERATIVE_AI_API_KEY` as a server-only variable.
- Keep `BIASLY_ADMIN_SECRET`, `ANALYSIS_BATCH_SIZE`, `/api/analyze`, the Zod schema, and all Supabase fields unchanged.
- Remove `@ai-sdk/openai` and `OPENAI_API_KEY` because this migration leaves no OpenAI model calls.

## Files Likely to Change

- `package.json`
- `package-lock.json`
- `lib/pipeline/analyze.ts`
- `.env.example`
- `AGENTS.md`
- `prompts/ai-analysis.md`

## Implementation Requirements

1. Install `@ai-sdk/google` and remove `@ai-sdk/openai`.
2. Replace the OpenAI provider import and model factory in `lib/pipeline/analyze.ts` with the Google provider and Gemini model.
3. Preserve explicit `maxRetries: 0` so the pipeline's outer loop remains the sole single retry.
4. Change saved analysis metadata to the selected Gemini model name.
5. Update environment and project documentation to refer to `GOOGLE_GENERATIVE_AI_API_KEY` and Gemini rather than OpenAI.
6. Do not expose the Google API key to browser code or alter public route request/response formats.

## Security Requirements

- `GOOGLE_GENERATIVE_AI_API_KEY` is server-only and must never use a `NEXT_PUBLIC_` prefix.
- Do not print, commit, or modify a real `.env.local` API-key value.
- Preserve `x-biasly-admin-secret` protection for `POST /api/analyze`.

## Acceptance Criteria

- `@ai-sdk/openai`, `openai(...)`, `OPENAI_API_KEY`, and `gpt-4o-mini` are absent from the active AI-analysis implementation.
- `POST /api/analyze` retains its existing authenticated request contract.
- Valid Gemini structured output is saved to the same Supabase analysis columns.
- The project builds and type-checks with the Google provider installed.

## Checks to Run

- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Manual Test Steps

1. Add `GOOGLE_GENERATIVE_AI_API_KEY` and `BIASLY_ADMIN_SECRET` to `.env.local`.
2. Start the app with `npm run dev`.
3. Trigger one article from PowerShell:

```powershell
$headers = @{ "x-biasly-admin-secret" = "YOUR_BIASLY_ADMIN_SECRET" }
Invoke-RestMethod -Uri "http://localhost:3000/api/analyze" -Method Post -Headers $headers -ContentType "application/json" -Body '{"limit":1}'
```

4. Watch the dev-server terminal for analysis logs and verify the corresponding `article_analyses` row in Supabase.
