-- Run this file once in Supabase Dashboard -> SQL Editor for an existing project.
-- It intentionally excludes base tables, RLS policies, and seed data.

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

ALTER TABLE article_analyses
    ADD COLUMN IF NOT EXISTS embedding extensions.vector(1536);

CREATE INDEX IF NOT EXISTS idx_article_analyses_embedding_cosine
    ON article_analyses
    USING ivfflat (embedding extensions.vector_cosine_ops)
    WITH (lists = 100)
    WHERE embedding IS NOT NULL;

CREATE OR REPLACE FUNCTION public.match_related_articles(
    query_article_id UUID,
    query_embedding extensions.vector(1536),
    match_count INTEGER DEFAULT 5
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    image_url TEXT,
    published_date TIMESTAMPTZ,
    raw_text TEXT,
    category TEXT,
    region TEXT,
    source_name TEXT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
    SELECT
        articles.id,
        articles.title,
        articles.image_url,
        articles.published_date,
        articles.raw_text,
        articles.category,
        articles.region,
        sources.name AS source_name
    FROM article_analyses
    INNER JOIN articles ON articles.id = article_analyses.article_id
    INNER JOIN sources ON sources.id = articles.source_id
    WHERE article_analyses.embedding IS NOT NULL
      AND articles.analyzed_at IS NOT NULL
      AND articles.id <> query_article_id
    ORDER BY article_analyses.embedding <=> query_embedding
    LIMIT LEAST(GREATEST(match_count, 1), 5);
$$;

REVOKE ALL ON FUNCTION public.match_related_articles(UUID, extensions.vector, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.match_related_articles(UUID, extensions.vector, INTEGER) TO service_role;
