export interface RejectionReason {
  reason: string;
  count: number;
}

export interface SourceResult {
  sourceName: string;
  status: 'success' | 'failed';
  candidatesFound: number;
  candidatesRejected: number;
  duplicatesSkipped: number;
  detailPagesScraped: number;
  articlesInserted: number;
  articlesRejected: number;
  articlesFailed: number;
  error?: string;
}

export interface ScrapeSummary {
  status: 'success' | 'failed';
  sourcesChecked: string[];
  candidatesFound: number;
  candidatesRejected: number;
  duplicatesSkipped: number;
  detailPagesScraped: number;
  articlesInserted: number;
  articlesRejected: number;
  articlesFailed: number;
  totalDurationMs: number;
  rejectionReasons: Record<string, number>;
}
