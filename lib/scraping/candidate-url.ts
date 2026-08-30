import 'server-only';

const REJECT_PATH_KEYWORDS = [
  '/category/', '/categories/',
  '/section/', '/sections/',
  '/topic/', '/topics/',
  '/tag/', '/tags/',
  '/author/', '/authors/',
  '/search',
  '/shows/', '/show/',
  '/programs/', '/program/',
  '/podcasts/', '/podcast/',
  '/live/', '/liveblog/', '/live-news/',
  '/games/', '/game/',
  '/products/', '/product/',
  '/reviews/', '/review/',
  '/shopping/', '/shop/',
  '/corporate/', '/about/',
  '/support/', '/help/',
  '/newsletters/', '/newsletter/',
  '/subscribe/', '/subscription/',
  '/video-only/', '/video/'
];

/**
 * Normalizes candidate URLs: resolves relative paths, removes query parameters,
 * hashes, and removes trailing slashes.
 */
export function normalizeUrl(urlStr: string, baseUrl: string): string {
  try {
    const parsed = new URL(urlStr, baseUrl);
    parsed.search = '';
    parsed.hash = '';
    let normalized = parsed.toString();
    if (normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1);
    }
    return normalized;
  } catch (err) {
    return urlStr;
  }
}

/**
 * Checks if a candidate URL matches anything on the non-article reject list (§9).
 */
export function isRejectedUrl(url: string): boolean {
  const lowercaseUrl = url.toLowerCase();
  for (const keyword of REJECT_PATH_KEYWORDS) {
    if (lowercaseUrl.includes(keyword)) {
      return true;
    }
  }
  return false;
}

/**
 * Validates if a URL is likely to be a real news article detail page for that source.
 * Requires same-host matching and standard article patterns (slug length, date structures, or IDs).
 * Uncertain choices are rejected.
 */
export function isLikelyArticleUrl(url: string, sourceName: string): boolean {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname;

    switch (sourceName.toLowerCase()) {
      case 'reuters': {
        const segments = path.split('/').filter(Boolean);
        // Reuters articles are normally /world/europe/some-slug-yyyy-mm-dd or /article/id
        if (segments.length < 3 && !path.startsWith('/article/')) {
          return false;
        }
        return true;
      }
      
      case 'npr':
        // NPR pattern: /yyyy/mm/dd/id/slug
        return /^\/\d{4}\/\d{2}\/\d{2}\/\d+\/[\w-]+/.test(path);

      case 'fox news':
      case 'foxnews': {
        const segments = path.split('/').filter(Boolean);
        // Fox News article URLs contain a category plus a slug (at least 2 segments, e.g. /politics/slug)
        if (segments.length < 2) return false;
        return true;
      }

      case 'bbc':
        // BBC news pattern: /news/articles/id or /news/world-id
        return path.includes('/news/articles/') || 
               path.includes('/news/world-') || 
               path.includes('/news/business-') || 
               path.includes('/news/technology-');

      case 'the guardian':
      case 'guardian':
        // Guardian pattern: /category/yyyy/mmm/dd/slug
        return /^\/[\w-]+\/\d{4}\/[a-z]{3}\/\d{2}\/[\w-]+/i.test(path);

      default: {
        const segments = path.split('/').filter(Boolean);
        // Generic fallback: needs at least 2 segments and final slug segment length > 10
        return segments.length >= 2 && segments[segments.length - 1].length > 10;
      }
    }
  } catch (err) {
    return false;
  }
}
