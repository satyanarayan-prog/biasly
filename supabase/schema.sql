-- Schema for Skew News (biasly)

-- 1. Enable pgcrypto extension if not already enabled (for gen_random_uuid())
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- Enable pgvector for article embeddings and cosine similarity search.
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- 2. Sources Table
CREATE TABLE IF NOT EXISTS sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    listing_url TEXT NOT NULL UNIQUE,
    parser_strategy TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    logo_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Articles Table
CREATE TABLE IF NOT EXISTS articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    original_url TEXT NOT NULL UNIQUE,
    canonical_url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    author TEXT,
    category TEXT,
    region TEXT,
    image_url TEXT NOT NULL,
    published_date TIMESTAMPTZ NOT NULL,
    raw_text TEXT NOT NULL,
    scraped_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    analyzed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for checking URL existence check / dedupe
CREATE INDEX IF NOT EXISTS idx_articles_original_url ON articles(original_url);
CREATE INDEX IF NOT EXISTS idx_articles_canonical_url ON articles(canonical_url);

-- 4. Article Analyses Table
CREATE TABLE IF NOT EXISTS article_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id UUID NOT NULL UNIQUE REFERENCES articles(id) ON DELETE CASCADE,
    summary TEXT NOT NULL,
    sentiment_score NUMERIC NOT NULL CONSTRAINT check_sentiment_range CHECK (sentiment_score >= -1 AND sentiment_score <= 1),
    sentiment_label TEXT NOT NULL CONSTRAINT check_sentiment_label CHECK (sentiment_label IN ('positive', 'neutral', 'negative')),
    bias_score NUMERIC NOT NULL CONSTRAINT check_bias_range CHECK (bias_score >= -1 AND bias_score <= 1),
    bias_label TEXT NOT NULL CONSTRAINT check_bias_label CHECK (bias_label IN ('left', 'center', 'right', 'mixed', 'unclear')),
    left_percentage INTEGER NOT NULL CONSTRAINT check_left_range CHECK (left_percentage >= 0 AND left_percentage <= 100),
    center_percentage INTEGER NOT NULL CONSTRAINT check_center_range CHECK (center_percentage >= 0 AND center_percentage <= 100),
    right_percentage INTEGER NOT NULL CONSTRAINT check_right_range CHECK (right_percentage >= 0 AND right_percentage <= 100),
    confidence NUMERIC NOT NULL CONSTRAINT check_confidence_range CHECK (confidence >= 0 AND confidence <= 1),
    framing_notes TEXT NOT NULL,
    loaded_terms JSONB NOT NULL DEFAULT '[]'::jsonb,
    disclaimer TEXT NOT NULL,
    model TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT check_percentages_sum CHECK (left_percentage + center_percentage + right_percentage = 100)
);

-- Existing projects need this ALTER after enabling the vector extension.
ALTER TABLE article_analyses
    ADD COLUMN IF NOT EXISTS embedding extensions.vector(1536);

-- Approximate cosine nearest-neighbor index for related articles.
CREATE INDEX IF NOT EXISTS idx_article_analyses_embedding_cosine
    ON article_analyses
    USING ivfflat (embedding extensions.vector_cosine_ops)
    WITH (lists = 100)
    WHERE embedding IS NOT NULL;

-- PostgREST cannot express pgvector distance operators directly. This service-only
-- RPC returns presentation fields, never the embedding itself.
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

-- 5. Logs Table
CREATE TABLE IF NOT EXISTS logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    level TEXT NOT NULL CONSTRAINT check_log_level CHECK (level IN ('info', 'warn', 'error')),
    message TEXT NOT NULL,
    payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Oxylabs Schedules Table
CREATE TABLE IF NOT EXISTS oxylabs_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    oxylabs_schedule_id TEXT NOT NULL UNIQUE, -- Stored as text to preserve large integer precision
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Oxylabs Schedule Runs Table
CREATE TABLE IF NOT EXISTS oxylabs_schedule_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    oxylabs_schedule_id TEXT NOT NULL REFERENCES oxylabs_schedules(oxylabs_schedule_id) ON DELETE CASCADE,
    job_id TEXT NOT NULL UNIQUE, -- Stored as text to preserve large integer precision
    status TEXT NOT NULL CONSTRAINT check_run_status CHECK (status IN ('pending', 'done', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- Enable RLS on all tables
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE oxylabs_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE oxylabs_schedule_runs ENABLE ROW LEVEL SECURITY;

-- Select policies (Allow anyone to read sources, articles, and analyses)
CREATE POLICY "Allow select to anyone" ON sources FOR SELECT TO public USING (true);
CREATE POLICY "Allow select to anyone" ON articles FOR SELECT TO public USING (true);
CREATE POLICY "Allow select to anyone" ON article_analyses FOR SELECT TO public USING (true);

-- No public insert, update, or delete policies are defined. 
-- Thus, only operations bypassing RLS (via the Service Role client) can modify data.
