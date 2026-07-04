import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import { CONFIG } from '@/config';

export interface PageData {
  url: string;
  title: string;
  content: string;
}

// Session cache mapping normalized target domain to crawled page results
const crawlSessionCache = new Map<string, PageData[]>();

/**
 * Normalizes a URL by stripping anchors and trailing slashes
 */
function normalizeUrl(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    parsed.hash = '';
    let href = parsed.href;
    if (href.endsWith('/')) {
      href = href.slice(0, -1);
    }
    return href;
  } catch (e) {
    return urlStr;
  }
}

/**
 * Heuristic Link Scorer: Evaluates both URL pathnames and anchor text keywords
 */
function scoreLink(urlPath: string, anchorText: string): number {
  let score = 0;
  const lowerPath = urlPath.toLowerCase();
  const lowerAnchor = anchorText.toLowerCase();

  // homepage score boost
  if (lowerPath === '/' || lowerPath === '') {
    return 20;
  }

  const weights = CONFIG.CRAWLER.SCORING.PATH_WEIGHTS;

  for (const [keyword, weight] of Object.entries(weights)) {
    if (lowerPath.includes(keyword)) {
      score += weight;
    }
    if (lowerAnchor.includes(keyword)) {
      score += weight; // Boost if found in anchor text as well
    }
  }

  return score;
}

/**
 * Clean Content Pipeline: removes layout components, duplicates, and trims whitespace
 */
function cleanPageText($: cheerio.CheerioAPI): string {
  // Remove navigation, footers, scripts, and styling layers
  $('script, style, iframe, noscript, svg, footer, nav, header, [role="banner"], [role="contentinfo"], .footer, .nav, .header, #footer, #header, #nav').remove();

  const paragraphs: string[] = [];

  // Extract text from standard content tags
  $('h1, h2, h3, p, li').each((_, el) => {
    const text = $(el).text().trim().replace(/\s+/g, ' ');
    if (text.length > 15 && text.length < 1500) {
      paragraphs.push(text);
    }
  });

  // Remove duplicates and merge paragraphs
  const uniqueParagraphs = Array.from(new Set(paragraphs));
  return uniqueParagraphs.join('\n\n');
}

/**
 * Crawl a single page with timeout boundaries
 */
async function crawlPage(url: string): Promise<PageData | null> {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: CONFIG.TIMEOUTS.CRAWLER, // 15 seconds timeout
    });

    const html = response.data;
    if (typeof html !== 'string') return null;

    const $ = cheerio.load(html);
    const title = $('title').text().trim() || $('h1').first().text().trim() || 'Untitled Page';
    const content = cleanPageText($);

    return { url, title, content };
  } catch (error: any) {
    console.warn(`Failed to crawl page ${url}: ${error.message}`);
    return null;
  }
}

/**
 * Score-prioritized BFS crawler visiting up to 10 pages
 */
export async function crawlWebsite(targetUrl: string): Promise<PageData[]> {
  const normalizedTarget = normalizeUrl(targetUrl);

  // Check cache
  if (crawlSessionCache.has(normalizedTarget)) {
    console.log(`CRAWLER CACHE HIT: ${normalizedTarget}`);
    return crawlSessionCache.get(normalizedTarget)!;
  }

  let baseUrlObj: URL;
  try {
    baseUrlObj = new URL(normalizedTarget);
  } catch (e) {
    console.error(`Invalid crawling target URL: ${targetUrl}`);
    return [];
  }

  const host = baseUrlObj.hostname;
  
  // Priority queue stores links as { url: string, score: number }
  let queue: { url: string; score: number }[] = [{ url: normalizedTarget, score: 100 }];
  const visited = new Set<string>();
  const results: PageData[] = [];
  const maxPages = CONFIG.CRAWLER.MAX_PAGES; // 10 pages

  while (queue.length > 0 && visited.size < maxPages) {
    // Pop highest scoring link
    const current = queue.shift()!;
    const normalizedCurrent = normalizeUrl(current.url);

    if (visited.has(normalizedCurrent)) {
      continue;
    }

    visited.add(normalizedCurrent);
    const pageData = await crawlPage(normalizedCurrent);

    if (pageData) {
      results.push(pageData);

      // Extract new links from crawled HTML
      try {
        const response = await axios.get(normalizedCurrent, {
          headers: { 'User-Agent': 'Mozilla/5.0...' },
          timeout: 5000,
        });
        const html = response.data;
        if (typeof html === 'string') {
          const $ = cheerio.load(html);
          
          $('a').each((_, el) => {
            const href = $(el).attr('href');
            const anchorText = $(el).text().trim();
            if (!href) return;

            try {
              let absoluteUrl = '';
              if (href.startsWith('/')) {
                absoluteUrl = `${baseUrlObj.protocol}//${baseUrlObj.host}${href}`;
              } else if (href.startsWith('http')) {
                absoluteUrl = href;
              } else {
                return;
              }

              const parsedLink = new URL(absoluteUrl);
              const normalizedLink = normalizeUrl(absoluteUrl);

              if (parsedLink.hostname === host && !visited.has(normalizedLink)) {
                // Calculate priority score
                const score = scoreLink(parsedLink.pathname, anchorText);
                
                // Exclude links with score below a critical thresh (e.g. privacy or careers pages)
                if (score > -15) {
                  const alreadyInQueue = queue.findIndex(q => q.url === normalizedLink);
                  if (alreadyInQueue === -1) {
                    queue.push({ url: normalizedLink, score });
                  } else if (queue[alreadyInQueue].score < score) {
                    queue[alreadyInQueue].score = score; // Update with higher score if discovered elsewhere
                  }
                }
              }
            } catch (e) {
              // Ignore invalid links
            }
          });

          // Sort queue in descending order of priority scores
          queue.sort((a, b) => b.score - a.score);
        }
      } catch (e) {
        // Link extraction failed, skip link parsing but continue BFS
      }
    }
  }

  // Session caching
  crawlSessionCache.set(normalizedTarget, results);
  return results;
}

/**
 * Limits crawled context size to prevent bloating prompt context windows
 */
export function limitAIContext(pages: PageData[]): string {
  const mergedText = pages.map(p => `[Page: ${p.url}]\n${p.content}`).join('\n\n');
  const maxChars = CONFIG.CRAWLER.MAX_AI_CONTEXT_KB * 1024;
  
  if (mergedText.length <= maxChars) {
    return mergedText;
  }

  // Cut text cleanly at paragraph bounds
  const paragraphs = mergedText.split('\n\n');
  let currentText = '';
  for (const para of paragraphs) {
    if (currentText.length + para.length > maxChars) {
      break;
    }
    currentText += para + '\n\n';
  }

  return currentText || mergedText.slice(0, maxChars);
}
