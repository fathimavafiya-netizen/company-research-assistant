import { crawlWebsite, limitAIContext, PageData } from '@/lib/crawler';

export class CrawlService {
  async execute(websiteUrl: string): Promise<{ pages: PageData[]; cleanedText: string }> {
    try {
      console.log(`CrawlService: Crawling website ${websiteUrl}`);
      const pages = await crawlWebsite(websiteUrl);
      const cleanedText = limitAIContext(pages);
      return { pages, cleanedText };
    } catch (error: any) {
      console.warn(`CrawlService failed to crawl ${websiteUrl}:`, error.message);
      return {
        pages: [],
        cleanedText: 'Web crawler failed to connect or parse website pages due to blocks or connection timeouts.',
      };
    }
  }
}
export const crawlService = new CrawlService();
