import { Source, InsertArticle } from '../supabase/types';
import { extractHomepageLinks } from '../scraping/extract';
import { isRejectedUrl, isLikelyArticleUrl } from '../scraping/candidate-url';
import { checkUrlsExist, insertArticle } from '../supabase/queries/articles';
import { fetchHtml } from '../scraping/oxylabs';
import { parseArticle, validateArticleGate } from '../scraping/article';
import { writeLog } from '../supabase/queries/logs';
import { ScrapeSummary } from './types';
import { getActiveSources } from '../supabase/queries/sources';

/**
 * Reusable per-source scraping step.
 * Processes homepage HTML content directly, allowing reuse by both live manual
 * scraping and Scheduler-triggered processing of pre-fetched job results.
 */
export async function processSourceHtml(
  source: Source,
  homepageHtml: string,
  limitPerSource: number,
  summary: ScrapeSummary
): Promise<void> {
  console.log(`[Pipeline] Processing source: ${source.name}`);
  
  // 1. Extract links
  const rawLinks = extractHomepageLinks(homepageHtml, source.listing_url);
  console.log(`[Pipeline] Extracted ${rawLinks.length} raw links from ${source.name} homepage`);

  // 2. Filter links using reject keywords and source-specific patterns
  const candidateUrls: string[] = [];
  for (const link of rawLinks) {
    summary.candidatesFound++;
    
    if (isRejectedUrl(link)) {
      summary.candidatesRejected++;
      summary.rejectionReasons['Rejected by non-article keywords list'] = 
        (summary.rejectionReasons['Rejected by non-article keywords list'] || 0) + 1;
      continue;
    }

    if (!isLikelyArticleUrl(link, source.name)) {
      summary.candidatesRejected++;
      summary.rejectionReasons[`Failed ${source.name} source-specific format check`] = 
        (summary.rejectionReasons[`Failed ${source.name} source-specific format check`] || 0) + 1;
      continue;
    }

    candidateUrls.push(link);
  }

  console.log(`[Pipeline] ${candidateUrls.length} candidate URLs passed first-stage filters.`);

  // 3. Deduplicate (chunked checkUrlsExist queries, max 15 per query)
  let survivingUrls: string[] = [];
  try {
    const existingUrls = await checkUrlsExist(candidateUrls);
    survivingUrls = candidateUrls.filter(url => !existingUrls.includes(url));
    summary.duplicatesSkipped += existingUrls.length;
    console.log(`[Pipeline] ${existingUrls.length} existing articles skipped. Surviving candidates: ${survivingUrls.length}`);
  } catch (err: any) {
    console.error(`[Pipeline] URL existence check failed for ${source.name}:`, err);
    await writeLog('error', `URL existence check failed for source ${source.name}`, { error: err.message });
    throw err;
  }

  // 4. Detail page scrape, parse, validate, and append-only insert
  let insertedCount = 0;
  for (const url of survivingUrls) {
    if (insertedCount >= limitPerSource) {
      console.log(`[Pipeline] Reached limit of ${limitPerSource} articles for ${source.name}. Stopping.`);
      break;
    }

    console.log(`[Pipeline] Scraping detail URL: ${url}`);
    summary.detailPagesScraped++;

    let detailHtml = '';
    try {
      detailHtml = await fetchHtml(url);
    } catch (err: any) {
      console.error(`[Pipeline] Detail scrape failed for ${url}:`, err);
      summary.articlesFailed++;
      continue;
    }

    const extracted = parseArticle(detailHtml, url, source.name);
    
    // Gate validation check
    if (!validateArticleGate(extracted, summary.rejectionReasons)) {
      console.log(`[Pipeline] Article gate validation failed for: ${url}`);
      summary.articlesRejected++;
      continue;
    }

    // Database insert
    try {
      const insertPayload: InsertArticle = {
        source_id: source.id,
        original_url: url,
        canonical_url: extracted.canonical_url,
        title: extracted.title!,
        description: extracted.description,
        author: extracted.author,
        category: extracted.category,
        region: extracted.region,
        image_url: extracted.image_url!,
        published_date: extracted.published_date!,
        raw_text: extracted.raw_text
      };

      await insertArticle(insertPayload);
      insertedCount++;
      summary.articlesInserted++;
      console.log(`[Pipeline] Inserted article [${insertedCount}/${limitPerSource}]: ${extracted.title}`);
    } catch (err: any) {
      console.error(`[Pipeline] Failed to insert article:`, err);
      summary.articlesFailed++;
      summary.rejectionReasons['Supabase database insert error'] = 
        (summary.rejectionReasons['Supabase database insert error'] || 0) + 1;
    }
  }
}

/**
 * Orchestrator for manual scrape operation.
 * Live-fetches source homepages through Oxylabs and runs the scrape-to-insert engine.
 */
export async function runManualScrape(options: {
  sources?: string[];
  limitPerSource?: number;
}): Promise<ScrapeSummary> {
  const startTime = Date.now();
  console.log('[Pipeline] runManualScrape orchestration started.');

  const selectedSourceNames = options.sources || [];
  const limitPerSource = options.limitPerSource !== undefined ? options.limitPerSource : 5;

  const summary: ScrapeSummary = {
    status: 'success',
    sourcesChecked: [],
    candidatesFound: 0,
    candidatesRejected: 0,
    duplicatesSkipped: 0,
    detailPagesScraped: 0,
    articlesInserted: 0,
    articlesRejected: 0,
    articlesFailed: 0,
    totalDurationMs: 0,
    rejectionReasons: {}
  };

  try {
    // 1. Fetch active sources from database
    const dbSources = await getActiveSources();
    const activeSources = dbSources.filter(src => {
      if (selectedSourceNames.length === 0) return true;
      return selectedSourceNames.some(name => src.name.toLowerCase() === name.toLowerCase());
    });

    console.log(`[Pipeline] Active sources to check: ${activeSources.map(s => s.name).join(', ')}`);
    await writeLog('info', `Manual scrape started for: ${activeSources.map(s => s.name).join(', ')}`);

    for (const source of activeSources) {
      summary.sourcesChecked.push(source.name);
      
      let homepageHtml = '';
      try {
        homepageHtml = await fetchHtml(source.listing_url);
      } catch (err: any) {
        console.error(`[Pipeline] Failed to fetch homepage for ${source.name}:`, err);
        await writeLog('error', `Failed to fetch homepage for ${source.name}`, { error: err.message });
        summary.articlesFailed++;
        continue;
      }

      try {
        await processSourceHtml(source, homepageHtml, limitPerSource, summary);
      } catch (err: any) {
        console.error(`[Pipeline] Error processing source ${source.name}:`, err);
      }
    }

    summary.status = 'success';
  } catch (err: any) {
    console.error('[Pipeline] Fatal pipeline error:', err);
    summary.status = 'failed';
    await writeLog('error', `Manual scraping pipeline crashed: ${err.message}`, { stack: err.stack });
  }

  summary.totalDurationMs = Date.now() - startTime;
  await writeLog('info', `Manual scrape completed. Status: ${summary.status}`, { summary });

  return summary;
}
