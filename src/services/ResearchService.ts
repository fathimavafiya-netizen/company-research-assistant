import { websiteResolver } from './WebsiteResolver';
import { searchService } from './SearchService';
import { crawlService } from './CrawlService';
import { aiService } from './AIService';
import { pdfService } from './PDFService';
import { responseBuilder } from './ResponseBuilder';
import { CompanyInfo } from '@/types';

export interface ResearchResult {
  companyInfo: CompanyInfo;
  sources: string[];
  pdfBase64: string;
}

// Client session cache for completed research reports to enable instant repeat searches
const completedResearchCache = new Map<string, ResearchResult>();

export class ResearchService {
  async execute(query: string, model?: string): Promise<ResearchResult> {
    const normalizedQuery = query.trim().toLowerCase();
    
    // Session Caching Check
    if (completedResearchCache.has(normalizedQuery)) {
      console.log(`RESEARCH SERVICE: Cache hit for query "${query}"`);
      return completedResearchCache.get(normalizedQuery)!;
    }

    console.log(`ResearchService: Initiating audit for query "${query}"`);

    // 1. Resolve Website URL (Timeout safety handled internally)
    const websiteUrl = await websiteResolver.resolve(query);
    console.log(`ResearchService: Resolved website to ${websiteUrl}`);

    // Extract raw company name
    let companyName = query;
    if (query.startsWith('http')) {
      try {
        const urlObj = new URL(query);
        const segments = urlObj.hostname.split('.');
        companyName = segments.length > 2 ? segments[1] : segments[0];
        companyName = companyName.charAt(0).toUpperCase() + companyName.slice(1);
      } catch (e) {
        // fallback
      }
    }

    // 2. Parallelize independent crawl, public details search, and competitor search
    console.log('ResearchService: Running parallel crawling and Serper search pipeline');
    const [crawlResult, publicDetails, rawCompetitors] = await Promise.all([
      crawlService.execute(websiteUrl),
      searchService.getPublicDetails(companyName),
      searchService.getRawCompetitors(companyName),
    ]);

    // 3. Merge and clean crawled pages and search snippets
    const sources: string[] = [];
    crawlResult.pages.forEach(p => sources.push(p.url));
    if (publicDetails.linkedin) sources.push(publicDetails.linkedin);
    if (publicDetails.wikipedia) sources.push(publicDetails.wikipedia);
    if (publicDetails.crunchbase) sources.push(publicDetails.crunchbase);

    const mergedInputData = {
      name: companyName,
      website: websiteUrl,
      phone: publicDetails.phone,
      address: publicDetails.address,
      crawledContent: crawlResult.cleanedText,
      publicInfo: publicDetails.snippets,
      rawCompetitors: rawCompetitors,
    };

    // 4. AIService completes analysis
    console.log('ResearchService: Executing OpenRouter AI completion analysis');
    const aiReport = await aiService.analyze(mergedInputData, model);

    // 5. ResponseBuilder maps elements to source attributions
    console.log('ResearchService: Mapping sources to attributed report keys');
    const companyInfo = responseBuilder.build(
      aiReport,
      publicDetails,
      websiteUrl,
      crawlResult.pages.length
    );

    // 6. PDFService compiles report to base64
    console.log('ResearchService: Invoking PDF compiler');
    const pdfBase64 = await pdfService.generateBase64(companyInfo);

    const result: ResearchResult = {
      companyInfo,
      sources: Array.from(new Set(sources)),
      pdfBase64,
    };

    // Save to completed cache
    completedResearchCache.set(normalizedQuery, result);
    return result;
  }
}
export const researchService = new ResearchService();
