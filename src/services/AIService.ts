import { analyzeCompanyData } from '@/lib/ai';
import { AIResearchReport } from '@/schemas/research';

export class AIService {
  async analyze(
    companyData: {
      name: string;
      website: string;
      phone?: string;
      address?: string;
      crawledContent: string;
      publicInfo: string[];
      rawCompetitors: { name: string; website: string; snippet: string }[];
    },
    model?: string
  ): Promise<AIResearchReport> {
    try {
      return await analyzeCompanyData(companyData, model);
    } catch (error: any) {
      console.error('AIService failed:', error.message);
      throw new Error(`AI Analysis failed: ${error.message}`);
    }
  }
}
export const aiService = new AIService();
