import 'server-only';
import * as cheerio from 'cheerio';
import { normalizeUrl } from './candidate-url';

export interface ExtractedArticle {
  title: string | null;
  description: string | null;
  author: string | null;
  category: string | null;
  region: string | null;
  image_url: string | null;
  published_date: string | null;
  raw_text: string;
  canonical_url: string;
}

/**
 * Parses article detail HTML using Cheerio.
 * Leverages OpenGraph, Twitter, and JSON-LD metadata formats for dates/images.
 * Cleans layout chrome/scripts and provides a sentence-splitting fallback.
 */
export function parseArticle(html: string, url: string, sourceName: string): ExtractedArticle {
  const $ = cheerio.load(html);

  // 1. Try to find and parse JSON-LD
  let jsonLdData: any = null;
  $('script[type="application/ld+json"]').each((_, elem) => {
    try {
      const txt = $(elem).text().trim();
      const parsed = JSON.parse(txt);
      
      const findArticleNode = (node: any): any => {
        if (!node) return null;
        if (Array.isArray(node)) {
          for (const item of node) {
            const found = findArticleNode(item);
            if (found) return found;
          }
        }
        if (node['@type'] === 'NewsArticle' || node['@type'] === 'Article' || node['@type'] === 'BlogPosting') {
          return node;
        }
        if (node['@graph'] && Array.isArray(node['@graph'])) {
          return findArticleNode(node['@graph']);
        }
        return null;
      };
      
      const articleNode = findArticleNode(parsed);
      if (articleNode) {
        jsonLdData = articleNode;
      }
    } catch (_) {}
  });

  // 2. Title Extraction
  let title = $('h1').first().text().trim() || 
              jsonLdData?.headline ||
              $('meta[property="og:title"]').attr('content')?.trim() || 
              $('meta[name="twitter:title"]').attr('content')?.trim() || 
              $('title').text().trim();

  if (title) {
    title = title.replace(/\s*\|\s*Reuters\s*$/i, '')
                 .replace(/\s*-\s*BBC News\s*$/i, '')
                 .replace(/\s*:\s*NPR\s*$/i, '')
                 .replace(/\s*\|\s*The Guardian\s*$/i, '')
                 .replace(/\s*\|\s*Fox News\s*$/i);
  }

  // 3. Image URL Extraction (og/twitter/JSON-LD)
  let image_url = $('meta[property="og:image"]').attr('content') || 
                    $('meta[name="twitter:image"]').attr('content') || 
                    null;
  if (!image_url && jsonLdData?.image) {
    if (typeof jsonLdData.image === 'string') {
      image_url = jsonLdData.image;
    } else if (Array.isArray(jsonLdData.image) && typeof jsonLdData.image[0] === 'string') {
      image_url = jsonLdData.image[0];
    } else if (typeof jsonLdData.image === 'object' && jsonLdData.image.url) {
      image_url = jsonLdData.image.url;
    }
  }

  // 4. Published Date Extraction (meta/time/JSON-LD)
  let published_date: string | null = jsonLdData?.datePublished || jsonLdData?.dateCreated || null;
  if (!published_date) {
    const dateMetaSelectors = [
      'meta[property="article:published_time"]',
      'meta[name="dcterms.created"]',
      'meta[name="pubdate"]',
      'meta[name="analyticsAttributes.articlePublishDate"]',
      'meta[property="og:article:published_time"]'
    ];
    for (const selector of dateMetaSelectors) {
      const val = $(selector).attr('content');
      if (val) {
        published_date = val;
        break;
      }
    }
  }
  if (!published_date) {
    const timeElem = $('time[datetime]').first();
    if (timeElem.length > 0) {
      published_date = timeElem.attr('datetime') || null;
    }
  }

  // 5. Canonical URL
  const canonical_url = $('link[rel="canonical"]').attr('href') || 
                        $('meta[property="og:url"]').attr('content') || 
                        url;

  // 6. Description, Author, Section
  const description = $('meta[property="og:description"]').attr('content')?.trim() || 
                      $('meta[name="description"]').attr('content')?.trim() || 
                      jsonLdData?.description ||
                      null;

  let author: string | null = null;
  if (jsonLdData?.author) {
    if (typeof jsonLdData.author === 'string') {
      author = jsonLdData.author;
    } else if (Array.isArray(jsonLdData.author)) {
      const aName = jsonLdData.author[0]?.name || jsonLdData.author[0];
      if (typeof aName === 'string') author = aName;
    } else if (typeof jsonLdData.author === 'object') {
      author = jsonLdData.author.name || null;
    }
  }
  if (!author) {
    author = $('meta[name="author"]').attr('content')?.trim() || 
             $('meta[property="og:article:author"]').attr('content')?.trim() || 
             $('a[class*="author"]').first().text().trim() || 
             null;
  }

  const category = $('meta[property="article:section"]').attr('content')?.trim() || 
                   $('meta[property="article:tag"]').attr('content')?.trim() || 
                   null;

  // 7. Cleanup HTML boilerplate/CSS/JS before extracting body
  $('script, style, iframe, noscript, nav, footer, header, svg, form, ad, .ad, .ads, .advertisement, [id*="ad-"], [class*="ad-"]').remove();
  $('.newsletter-signup, .newsletter, .subscription, .social-share, .social, .related-content, .most-popular, .most-viewed, [class*="newsletter"], [class*="related"]').remove();

  // Source-specific content container selectors
  let textSelector = 'article p, main p';
  const srcLower = sourceName.toLowerCase();
  if (srcLower.includes('reuters')) {
    textSelector = '[class*="ArticleBody"] p, .article-body__content__17YQu p, article p';
  } else if (srcLower.includes('npr')) {
    textSelector = '#storytext p';
  } else if (srcLower.includes('fox')) {
    textSelector = '.article-body p';
  } else if (srcLower.includes('guardian')) {
    textSelector = 'div[data-gu-name="body"] p, .article-body-commercial-selector p, article p';
  } else if (srcLower.includes('bbc')) {
    textSelector = 'article [class*="Paragraph"], article p';
  }

  const paragraphs: string[] = [];
  $(textSelector).each((_, elem) => {
    const pText = $(elem).text().trim();
    if (pText.length > 30 && 
        !pText.toLowerCase().startsWith('photo:') && 
        !pText.toLowerCase().startsWith('image:') && 
        !pText.toLowerCase().startsWith('read more:') &&
        !pText.toLowerCase().includes('contributed to this report')) {
      paragraphs.push(pText);
    }
  });

  let raw_text = paragraphs.join('\n\n');

  // Sentence-split fallback if layout returns a single large block
  if (paragraphs.length === 1 && raw_text.length >= 900) {
    const sentences = raw_text.match(/[^.!?]+[.!?]+(\s|\b|$)/g) || [raw_text];
    const groupedParagraphs: string[] = [];
    let currentGroup: string[] = [];
    
    sentences.forEach((sentence) => {
      currentGroup.push(sentence.trim());
      if (currentGroup.length >= 3) {
        groupedParagraphs.push(currentGroup.join(' '));
        currentGroup = [];
      }
    });
    if (currentGroup.length > 0) {
      groupedParagraphs.push(currentGroup.join(' '));
    }
    raw_text = groupedParagraphs.join('\n\n');
  }

  return {
    title: title || null,
    description,
    author,
    category,
    region: null,
    image_url,
    published_date,
    raw_text,
    canonical_url: normalizeUrl(canonical_url, url)
  };
}

/**
 * Validates article detail structure and applies Content Gate rules (§13).
 */
export function validateArticleGate(
  article: ExtractedArticle, 
  rejectionReasons: Record<string, number>
): boolean {
  if (!article.title || article.title.length < 5) {
    rejectionReasons['Missing or too short title'] = (rejectionReasons['Missing or too short title'] || 0) + 1;
    return false;
  }
  
  // Rejects generic titles matching common category/listing signatures
  const genericTitles = ['homepage', 'news', 'world', 'politics', 'business', 'opinion', 'sport', 'lifestyle', 'culture'];
  if (genericTitles.includes(article.title.toLowerCase())) {
    rejectionReasons['Generic or section title'] = (rejectionReasons['Generic or section title'] || 0) + 1;
    return false;
  }

  if (!article.published_date) {
    rejectionReasons['Missing published date'] = (rejectionReasons['Missing published date'] || 0) + 1;
    return false;
  }

  if (!article.image_url) {
    rejectionReasons['Missing image URL'] = (rejectionReasons['Missing image URL'] || 0) + 1;
    return false;
  }

  if (!article.raw_text) {
    rejectionReasons['Empty body text'] = (rejectionReasons['Empty body text'] || 0) + 1;
    return false;
  }

  // Quality gate check: >= 3 paragraphs OR >= 900 cleaned characters
  const paragraphCount = article.raw_text.split('\n\n').filter(Boolean).length;
  const characterCount = article.raw_text.length;
  if (paragraphCount < 3 && characterCount < 900) {
    rejectionReasons['Failed quality gate (paragraphs < 3 and chars < 900)'] = 
      (rejectionReasons['Failed quality gate (paragraphs < 3 and chars < 900)'] || 0) + 1;
    return false;
  }

  return true;
}
