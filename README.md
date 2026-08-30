This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## pgvector and Related Articles

For an existing Supabase project, run [supabase/pgvector.sql](./supabase/pgvector.sql) once in Supabase Dashboard -> SQL Editor. Do not rerun the full `supabase/schema.sql`, because it includes base policies that already exist in an initialized project.

To manually process all missing analyses and embeddings, start the development server in one PowerShell terminal:

```powershell
npm run dev
```

In a second PowerShell terminal, set the secret for that terminal and trigger the protected endpoint:

```powershell
$env:BIASLY_ADMIN_SECRET = "<your BIASLY_ADMIN_SECRET value>"

curl.exe -X POST http://localhost:3000/api/analyze `
  -H "Content-Type: application/json" `
  -H "x-biasly-admin-secret: $env:BIASLY_ADMIN_SECRET" `
  -d "{}"
```

Watch the development-server terminal for `saved analysis + embedding` and `embedding backfilled (analysis unchanged)` logs.

Verify that embeddings and `analyzed_at` values are set in Supabase SQL Editor:

```sql
SELECT
  COUNT(*) FILTER (WHERE aa.embedding IS NOT NULL) AS embedded_analyses,
  COUNT(*) FILTER (WHERE aa.embedding IS NOT NULL AND a.analyzed_at IS NOT NULL) AS embedded_and_analyzed
FROM article_analyses AS aa
JOIN articles AS a ON a.id = aa.article_id;
```

For an embedding-only backfill test, choose an `article_id` from the query below, set that row's embedding to `NULL`, then rerun the API request. The second run should only emit the backfill log for that article:

```sql
SELECT article_id
FROM article_analyses
WHERE embedding IS NOT NULL
LIMIT 1;

UPDATE article_analyses
SET embedding = NULL
WHERE article_id = '<article-id>'
RETURNING article_id;
```

With at least two embedded articles, open `http://localhost:3000/article?id=<article-id>` in a browser. The Related Articles section shows up to five stored similar articles and is hidden when no embedding is available.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
