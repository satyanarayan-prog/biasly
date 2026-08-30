# Goal: Refactor Oxylabs Scraping Pipeline to Match Reference Architecture

Refactor the current consolidated scraping implementation into a decoupled, modular system of files across `lib/scraping/`, `lib/pipeline/`, and `lib/auth/`. This includes adding the GET `/api/sources` endpoint, a timing-safe admin secret validation module, and a reusable `processSourceHtml` function to support future scheduling integration.

## Skills Read
- `.agents/skills/web-scraper-api`
- `.agents/skills/supabase`

## Existing Code Inspected
- `app/api/scrape/route.ts` - current API endpoint.
- `lib/scraping/pipeline.ts` - current combined scraping logic.
- `lib/supabase/queries/articles.ts` - `checkUrlsExist` (deduplication check).
- `lib/supabase/queries/sources.ts` - queries for sources.

## Proposed Layout

### 1. Scraping Layer (`lib/scraping/` - server-only)
- **`lib/scraping/oxylabs.ts`**: Implements `fetchHtml(url)` with Basic Auth from environment variables, 180s timeout using `AbortController`, and `OxylabsError` parsing.
- **`lib/scraping/candidate-url.ts`**: Home of the non-article reject list, `normalizeUrl`, `isRejectedUrl`, and `isLikelyArticleUrl`.
- **`lib/scraping/extract.ts`**: Cheerio extraction targeting story elements on the homepage.
- **`lib/scraping/article.ts`**: `parseArticle` extracting title, published date, image, description, author, section, body paragraphs, and validating against the content gate (3+ paragraphs or 900+ chars).

### 2. Pipeline Orchestrator (`lib/pipeline/`)
- **`lib/pipeline/types.ts`**: Common pipeline types.
- **`lib/pipeline/scrape.ts`**: Contains `runManualScrape` and `processSourceHtml`. The latter is decoupled from live fetching so the scheduler can pass HTML from completed runs.

### 3. Authentication (`lib/auth/`)
- **`lib/auth/admin-auth.ts`**:timing-safe comparison function for the `x-biasly-admin-secret` validation.

### 4. API Endpoints (`app/api/`)
- **`app/api/scrape/route.ts`**: Uses `admin-auth` and triggers `runManualScrape`.
- **`app/api/sources/route.ts`**: Exposes `GET /api/sources` to list active sources.

## Acceptance Criteria
- Clean division of code into modular files matching the layout.
- The pipeline functions exactly as before, successfully fetching and validating news stories.
- Reusable `processSourceHtml` exists and handles the scrape-to-insert steps without live homepage fetching.
- API is protected by timing-safe admin auth.
- No compilation/typecheck errors.

