import "server-only";

import { supabase, getSupabaseAdmin } from '../client';
import {
  Article,
  InsertArticle,
  ArticleAnalysis,
  InsertArticleAnalysis,
  ArticleWithSourceAndAnalysis,
  PendingAnalysisArticle,
  RelatedArticle,
} from '../types';

/**
 * Fetch latest analyzed articles for the homepage.
 * Joins with source and analysis details.
 */
export async function getArticles(limit: number = 20): Promise<ArticleWithSourceAndAnalysis[]> {
  const { data, error } = await supabase
    .from('articles')
    .select('*, sources(*), article_analyses(*)')
    .not('analyzed_at', 'is', null)
    .order('published_date', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching articles:', error);
    throw error;
  }

  // Cast since supabase-js does not statically type relations out-of-the-box
  return (data as unknown as ArticleWithSourceAndAnalysis[]) || [];
}

/**
 * Fetch a single article by its ID, with its source and analysis.
 */
export async function getArticleById(id: string): Promise<ArticleWithSourceAndAnalysis | null> {
  const { data, error } = await supabase
    .from('articles')
    .select('*, sources(*), article_analyses(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`Error fetching article by id ${id}:`, error);
    throw error;
  }

  // Cast since supabase-js does not statically type relations out-of-the-box
  return data as unknown as ArticleWithSourceAndAnalysis | null;
}

/**
 * Insert a new article.
 * Requires admin privileges (service role).
 */
export async function insertArticle(article: InsertArticle): Promise<Article> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin
    .from('articles')
    .insert([article])
    .select()
    .single();

  if (error) {
    console.error('Error inserting article:', error);
    throw error;
  }

  return data;
}

/**
 * Check which URLs from a list already exist in the database.
 * Processes in chunks of max 15 URLs per query as per "URL existence check" rule.
 */
export async function checkUrlsExist(urls: string[]): Promise<string[]> {
  if (!urls || urls.length === 0) return [];

  const existingUrls: string[] = [];
  const chunkSize = 15;

  for (let i = 0; i < urls.length; i += chunkSize) {
    const chunk = urls.slice(i, i + chunkSize);
    const { data, error } = await supabase
      .from('articles')
      .select('original_url')
      .in('original_url', chunk);

    if (error) {
      console.error('Error checking URL existence chunk:', error);
      throw error;
    }

    if (data) {
      data.forEach(row => existingUrls.push(row.original_url));
    }
  }

  return existingUrls;
}

/**
 * Get all articles pending analysis.
 * An article is pending when no article_analyses row exists for it.
 * Uses a select and client-side filter to be 100% safe from PostgREST joined-filter errors.
 */
export async function getPendingArticles(
  limit?: number,
  articleIds?: string[],
): Promise<PendingAnalysisArticle[]> {
  const admin = getSupabaseAdmin();
  
  // We fetch articles and their analyses metadata
  let query = admin
    .from('articles')
    .select('*, article_analyses(id, embedding)')
    .order('created_at', { ascending: false });

  if (articleIds) {
    query = query.in('id', articleIds);
  }

  if (limit !== undefined) {
    query = query.limit(limit * 2); // Fetch extra to account for filtering
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching articles for pending check:', error);
    throw error;
  }

  // Filter in JS to verify if article_analyses relation is missing/empty
  const pending = (data || []).flatMap((row) => {
    const article = row as Article & {
      article_analyses:
        | Pick<ArticleAnalysis, 'id' | 'embedding'>
        | Pick<ArticleAnalysis, 'id' | 'embedding'>[]
        | null;
    };
    const relation = article.article_analyses;
    const analysis = Array.isArray(relation) ? relation[0] ?? null : relation;

    if (analysis?.embedding) {
      return [];
    }

    const articleFields = { ...article } as Record<string, unknown>;
    delete articleFields.article_analyses;
    return [{ ...articleFields, analysis } as PendingAnalysisArticle];
  });

  // Apply actual limit if specified
  return limit !== undefined ? pending.slice(0, limit) : pending;
}

/**
 * Insert article analysis and mark article as analyzed.
 * Requires admin privileges (service role).
 */
export async function saveArticleAnalysis(
  analysis: InsertArticleAnalysis,
): Promise<ArticleAnalysis> {
  const admin = getSupabaseAdmin();
  
  // 1. Save the analysis
  const { data: analysisData, error: analysisError } = await admin
    .from('article_analyses')
    .insert([analysis])
    .select()
    .single();

  if (analysisError) {
    console.error('Error saving article analysis:', analysisError);
    throw analysisError;
  }

  // 2. Mark analyzed_at timestamp on the article
  const { error: articleUpdateError } = await admin
    .from('articles')
    .update({ analyzed_at: new Date().toISOString() })
    .eq('id', analysis.article_id);

  if (articleUpdateError) {
    console.error(`Error updating analyzed_at for article ${analysis.article_id}:`, articleUpdateError);
    throw articleUpdateError;
  }

  return analysisData;
}

/**
 * Save an embedding for an existing valid analysis, then mark the article as
 * analyzed. This supports embedding backfills without re-running the analysis.
 */
export async function saveArticleEmbedding(
  articleId: string,
  embedding: number[],
): Promise<void> {
  const admin = getSupabaseAdmin();
  const { data, error: embeddingError } = await admin
    .from('article_analyses')
    .update({ embedding })
    .eq('article_id', articleId)
    .select('id')
    .maybeSingle();

  if (embeddingError || !data) {
    throw embeddingError ?? new Error(`No analysis exists for article ${articleId}.`);
  }

  const { error: articleUpdateError } = await admin
    .from('articles')
    .update({ analyzed_at: new Date().toISOString() })
    .eq('id', articleId);

  if (articleUpdateError) {
    throw articleUpdateError;
  }
}

/**
 * Query the server-only RPC that applies pgvector cosine similarity.
 */
export async function getRelatedArticles(
  articleId: string,
  embedding: number[],
): Promise<RelatedArticle[]> {
  const admin = getSupabaseAdmin();
  const { data, error } = await admin.rpc('match_related_articles', {
    query_article_id: articleId,
    query_embedding: embedding,
    match_count: 5,
  });

  if (error) {
    console.error(`Error fetching related articles for ${articleId}:`, error);
    throw error;
  }

  return (data ?? []) as RelatedArticle[];
}
