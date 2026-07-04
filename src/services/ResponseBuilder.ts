import { CompanyInfo, AttributedValue, Competitor } from '@/types';
import { AIResearchReport } from '@/schemas/research';

export class ResponseBuilder {
  build(
    aiReport: AIResearchReport,
    publicDetails: {
      phone?: string;
      address?: string;
      founded?: string;
      employees?: string;
      headquarters?: string;
      linkedin?: string;
      wikipedia?: string;
      crunchbase?: string;
    },
    resolvedWebsite: string,
    crawledPagesCount: number
  ): CompanyInfo {
    // Resolve values prioritize AI parsed values, fallback to Serper metadata if AI returns empty
    const resolvedName = resolvedWebsite
      .replace(/^(https?:\/\/)?(www\.)?/, '')
      .split('.')[0]
      .replace(/^\w/, (c) => c.toUpperCase());

    const nameVal: AttributedValue<string> = {
      value: resolvedName,
      source: 'Google Search Resolution',
    };

    const websiteVal: AttributedValue<string> = {
      value: resolvedWebsite,
      source: 'Google Serper Mappings',
    };

    const phoneVal: AttributedValue<string> = {
      value: publicDetails.phone || '',
      source: publicDetails.phone ? 'Google Knowledge Graph' : 'Not Resolved',
    };

    // If crawler found a phone, we could override, but we use the merged detail
    const addressVal: AttributedValue<string> = {
      value: aiReport.headquarters !== 'Not Found' ? aiReport.headquarters : (publicDetails.address || ''),
      source: aiReport.headquarters !== 'Not Found' ? 'AI Synthesis' : (publicDetails.address ? 'Google Search headquarters location' : 'Not Resolved'),
    };

    const industryVal: AttributedValue<string> = {
      value: aiReport.industry,
      source: 'AI Industry Analysis',
    };

    const foundedVal: AttributedValue<string> = {
      value: aiReport.founded !== 'Not Found' ? aiReport.founded : (publicDetails.founded || 'Not Found'),
      source: aiReport.founded !== 'Not Found' ? 'AI Synthesis' : (publicDetails.founded ? 'Google Knowledge Graph' : 'Not Found'),
    };

    const employeesVal: AttributedValue<string> = {
      value: aiReport.employees !== 'Not Found' ? aiReport.employees : (publicDetails.employees || 'Not Found'),
      source: aiReport.employees !== 'Not Found' ? 'AI Synthesis' : (publicDetails.employees ? 'Google Knowledge Graph' : 'Not Found'),
    };

    const headquartersVal: AttributedValue<string> = {
      value: publicDetails.headquarters || aiReport.headquarters || 'Not Found',
      source: publicDetails.headquarters ? 'Google Search headquarters' : 'AI Synthesis',
    };

    const summaryVal: AttributedValue<string> = {
      value: aiReport.summary,
      source: crawledPagesCount > 0 
        ? 'AI Synthesis using Corporate Website Crawls & Google Search' 
        : 'AI Synthesis using Google Search listings',
    };

    const productsVal: AttributedValue<string[]> = {
      value: aiReport.products,
      source: crawledPagesCount > 0 ? 'Corporate site pages & AI categorization' : 'Serper.dev Search Listings',
    };

    const painPointsVal: AttributedValue<string[]> = {
      value: aiReport.pain_points,
      source: 'AI Market Analysis & Competitive Gap Models',
    };

    const competitorsVal: AttributedValue<Competitor[]> = {
      value: aiReport.competitors,
      source: 'Google Search competitor query matched with AI Filters',
    };

    return {
      name: nameVal,
      website: websiteVal,
      phone: phoneVal,
      address: addressVal,
      industry: industryVal,
      founded: foundedVal,
      employees: employeesVal,
      headquarters: headquartersVal,
      summary: summaryVal,
      products: productsVal,
      pain_points: painPointsVal,
      competitors: competitorsVal,
    };
  }
}
export const responseBuilder = new ResponseBuilder();
