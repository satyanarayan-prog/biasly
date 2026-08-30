import 'server-only';
import * as cheerio from 'cheerio';
import { normalizeUrl } from './candidate-url';

/**
 * Extracts visible story/article card links from homepage HTML content.
 * Removes common page chrome (navigation, header, footer, aside, forms)
 * before extracting links to isolate main content areas.
 */
export function extractHomepageLinks(html: string, sourceUrl: string): string[] {
  const $ = cheerio.load(html);

  // Remove common layout chrome containing site-wide links
  $('nav, header, footer, aside, form, .nav, .header, .footer, .navigation, .menu, #header, #footer').remove();
  
  const links: string[] = [];

  $('a[href]').each((_, elem) => {
    const href = $(elem).attr('href');
    if (href) {
      const normalized = normalizeUrl(href, sourceUrl);
      if (normalized.startsWith('http') && !links.includes(normalized)) {
        links.push(normalized);
      }
    }
  });

  return links;
}
