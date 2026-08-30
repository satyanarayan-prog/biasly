# Goal: Implement Oxylabs Scraping Pipeline

Establish the manual scraping pipeline (`POST /api/scrape`) utilizing Oxylabs Web Scraper API (universal source) to scrape selected news sources, extract article detail links from the homepage, fetch and parse detail pages, validate articles against the quality gate, deduplicate URLs, and persist new articles to Supabase.

## Skills Read
- `.agents/skills/web-scraper-api` (referred to as `oxylabs-web-scraper`)
- `.agents/skills/supabase`

## Existing Code Inspected
- `lib/supabase/client.ts` - exports `supabase` and `supabaseAdmin`/`getSupabaseAdmin()`.
- `lib/supabase/queries/sources.ts` - fetches active sources.
- `lib/supabase/queries/articles.ts` - implements `insertArticle`, `checkUrlsExist`.
- `lib/supabase/queries/logs.ts` - logs status.
- `supabase/schema.sql` - defines the `sources` and `articles` table schemas.

## Decisions or Assumptions
- **Universal Scraper**: Use Oxylabs Universal Scraper API (`https://realtime.oxylabs.io/v1/queries` with basic auth) to fetch raw HTML.
- **Cheerio Parser**: Install and use `cheerio` for robust DOM traversing.
- **Selective Extraction**: homepage parsers will target visible story cards, filtering out navigation, footer, social, category, and other non-article paths based on a reject list.
- **Article Content Gate**: An article is only saved if it has a title, published date, image URL, original URL, and body text that passes the quality threshold (either 3+ meaningful paragraphs or 900+ meaningful characters after cleaning).
- **Admin Secret Header**: Require `x-biasly-admin-secret` request header. Compare against `process.env.BIASLY_ADMIN_SECRET` or fallback `process.env['x-biasly-admin-secret']`.

## Files Likely to Change
- `package.json` - add `cheerio` dependency.
- `app/api/scrape/route.ts` [NEW] - API endpoint for triggering manual scraping.
- `lib/scraping/pipeline.ts` [NEW] - scrape-to-insert orchestration, parser rules, and validation logic.

## Implementation Requirements

1. **Cheerio Installation**:
   - Run `npm install cheerio` to install cheerio.
   - Run `npm install --save-dev @types/cheerio` if using typescript parsing, or use standard import.

2. **Scraper Orchestration (`lib/scraping/pipeline.ts`)**:
   - Define a shared client function for calling Oxylabs Universal Scraper API.
   - Fetch the active sources from Supabase using `getActiveSources`.
   - For each selected source:
     - Scrape the homepage HTML using Oxylabs.
     - Parse the HTML with Cheerio to extract candidate links.
     - Filter links using the **non-article reject list** and source-specific patterns.
     - Deduplicate against database using `checkUrlsExist` in chunks of max 15 URLs.
     - Scrape the detail HTML of each new candidate article up to the limit (e.g., 5 per source).
     - Extract metadata (title, image URL, published date, description, author, category, region) and raw body text.
     - Clean up body text: strip scripts, styles, social links, ads, newsletter signups, repeated navigation labels, etc.
     - Validate against the **article content gate**.
     - Insert valid articles to Supabase via `insertArticle`.
     - Log run statistics (sources checked, candidates found, duplicates skipped, articles inserted, rejections, errors). Write system logs using `writeLog`.

3. **API Endpoint (`app/api/scrape/route.ts`)**:
   - Accept `POST` requests.
   - Require `x-biasly-admin-secret` in headers. Compare against `process.env.BIASLY_ADMIN_SECRET` or fallback `process.env['x-biasly-admin-secret']`.
   - Support optional JSON body parameters:
     - `sources` (array of source names to scrape, optional)
     - `limit` (max articles to insert per source, optional, default: 5)
   - Trigger the scrape-to-insert pipeline and return the logging summary object.

## Security Requirements
- Ensure `BIASLY_ADMIN_SECRET` is read securely.
- Reject requests missing the header or with invalid secrets with `401 Unauthorized`.
- Never expose the Oxylabs or Supabase keys to client bundles.

## Acceptance Criteria
- Running the `curl` command to `/api/scrape` successfully scrapes active sources, extracts articles, dedupes them, and inserts new ones.
- Statistics summary is returned correctly in the JSON response.
- System logs are written to the `logs` table in Supabase.
- Verification of content cleanup and validation gate.

## Checks to Run
- `npm run build` or `npm run typecheck` to ensure no compile errors.
- Test endpoint response structure and verification of RLS security.

## Exact Manual Test Steps Expected After Implementation
- Start Next.js dev server: `npm run dev`
- Run test curl command:
  ```bash
  curl -X POST http://localhost:3000/api/scrape \
    -H "Content-Type: application/json" \
    -H "x-biasly-admin-secret: Mybiaslyadminpassword_1" \
    -d '{"sources": ["NPR", "Fox News"], "limit": 2}'
  ```
- Check server console for pipeline logs and database `logs`/`articles` tables for new records.

