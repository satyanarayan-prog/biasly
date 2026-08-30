export interface Source {
  id: string;
  name: string;
  listing_url: string;
  parser_strategy: string | null;
  active: boolean;
  logo_url: string | null;
  created_at: string;
}

export type InsertSource = Omit<Source, 'id' | 'created_at'>;

export interface Article {
  id: string;
  source_id: string;
  original_url: string;
  canonical_url: string;
  title: string;
  description: string | null;
  author: string | null;
  category: string | null;
  region: string | null;
  image_url: string;
  published_date: string;
  raw_text: string;
  scraped_at: string;
  analyzed_at: string | null;
  created_at: string;
}

export type InsertArticle = Omit<Article, 'id' | 'scraped_at' | 'analyzed_at' | 'created_at'>;

export interface ArticleWithSourceAndAnalysis extends Article {
  sources: Source;
  article_analyses: ArticleAnalysis | null;
}

export interface ArticleAnalysis {
  id: string;
  article_id: string;
  summary: string;
  sentiment_score: number;
  sentiment_label: 'positive' | 'neutral' | 'negative';
  bias_score: number;
  bias_label: 'left' | 'center' | 'right' | 'mixed' | 'unclear';
  left_percentage: number;
  center_percentage: number;
  right_percentage: number;
  confidence: number;
  framing_notes: string;
  loaded_terms: string[] | Record<string, unknown>;
  disclaimer: string;
  model: string;
  embedding: number[] | null;
  created_at: string;
}

export type InsertArticleAnalysis = Omit<ArticleAnalysis, 'id' | 'created_at'>;

export type PendingAnalysisArticle = Article & {
  analysis: Pick<ArticleAnalysis, 'id' | 'embedding'> | null;
};

export interface RelatedArticle {
  id: string;
  title: string;
  image_url: string;
  published_date: string;
  raw_text: string;
  category: string | null;
  region: string | null;
  source_name: string;
}

export interface SystemLog {
  id: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  payload: Record<string, unknown> | null;
  created_at: string;
}

export type InsertSystemLog = Omit<SystemLog, 'id' | 'created_at'>;

export interface OxylabsSchedule {
  id: string;
  source_id: string;
  oxylabs_schedule_id: string;
  created_at: string;
}

export type InsertOxylabsSchedule = Omit<OxylabsSchedule, 'id' | 'created_at'>;

export interface OxylabsScheduleRun {
  id: string;
  oxylabs_schedule_id: string;
  job_id: string;
  status: 'pending' | 'done' | 'failed';
  created_at: string;
  processed_at: string | null;
}

export type InsertOxylabsScheduleRun = Omit<OxylabsScheduleRun, 'id' | 'created_at' | 'processed_at'>;
