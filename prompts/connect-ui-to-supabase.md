# Implementation Prompt: Connect UI to Supabase

## Goal
Replace the mock data in the homepage and article details page with real data fetched dynamically from our Supabase database.

## Skills Read
- `node_modules/next/dist/docs/` (Server Components, passing props)
- `.agents/skills/supabase`

## Existing Code Inspected
- `app/page.tsx` (Renders HomePage)
- `components/home-page.tsx` (Renders articles cards using hardcoded `topNews` mock data)
- `app/article/page.tsx` (Renders detailed article using mock `getArticleById` from `lib/data.ts`)

## Decisions or Assumptions
- **Server Components**: Both `app/page.tsx` and `app/article/page.tsx` are React Server Components (RSC) and can run queries directly from `lib/supabase/queries/articles.ts` on render.
- **Props Passing**: We will keep `components/home-page.tsx` as a presentation component that accepts `articles` as a prop from the Server Component `app/page.tsx`.
- **Field Mapping**:
  - `timeAgo`: We will implement a lightweight utility function `formatTimeAgo(dateString)` to calculate friendly times like "2h ago" or "3d ago" dynamically from `published_date`.
  - `readTime`: Calculated dynamically based on reading speed (e.g., `Math.max(1, Math.ceil(raw_text.split(/\s+/).length / 200)) + " min read"`).
  - `sources`: In this stage, we can show a default count of sources (e.g. 5, matching the seeded sources) or fall back to a reasonable integer.
  - `paragraphs`: We will split `raw_text` by paragraph boundaries (newlines) to dynamically render them on the details page.
  - `aiSummary`: We will split `summary` text into sentences or bullet points for the AI Summary sidebar.

## Files Likely to Change
- [MODIFY] `app/page.tsx`
- [MODIFY] `components/home-page.tsx`
- [MODIFY] `app/article/page.tsx`

## Implementation Requirements

### 1. Update Homepage (`app/page.tsx` and `components/home-page.tsx`)
- Modify `app/page.tsx` to:
  - Fetch the latest 12 articles using `getArticles(12)`.
  - Pass the retrieved array to `<HomePage />`.
- Modify `components/home-page.tsx` to:
  - Accept `articles` prop containing `ArticleWithSourceAndAnalysis[]`.
  - Replace the hardcoded `topNews` list with the passed prop.
  - Extract analysis percentages (`left_percentage`, `center_percentage`, `right_percentage`) from `article_analyses`. If an article's analysis is not loaded, fallback gracefully to neutral defaults (`left: 33`, `center: 34`, `right: 33`).
  - Calculate `timeAgo` and `readTime` dynamically.

### 2. Update Details Page (`app/article/page.tsx`)
- Modify `app/article/page.tsx` to:
  - Read query parameter `id`.
  - Call our Supabase `getArticleById(id)`.
  - If the article is not found, render a friendly "Article not found" message or fallback to the latest article.
  - Map the database properties to the template:
    - Author: `article.author`
    - Date: `article.published_date` (formatted nicely)
    - Paragraphs: `article.raw_text.split(/\r?\n/).filter(Boolean)`
    - AI Summary: Split `article_analyses.summary` sentences as bullets.
    - Bias percentages: Read from `article_analyses`.

## Security Requirements
- All queries must run on the server side (in Server Components).
- No service role keys or database credentials must leak to the client bundle.

## Acceptance Criteria
1. The Home page loads correctly, showing the dummy article(s) stored in your Supabase database instead of the hardcoded mock list.
2. The Article Details page loads correctly, showing the detailed text, title, bias percentages, and summary fetched from the database.
3. The application builds cleanly with `npm run build` and runs without type errors.

## Checks to Run
- `npm run typecheck`
- `npm run lint`

## Exact Manual Test Steps
1. Insert a dummy article using the SQL Editor.
2. Visit `http://localhost:3000` to confirm that the dummy article appears as a card on the homepage.
3. Click on the card to visit `/article?id=<id>` and confirm all details are rendered dynamically from the database.

