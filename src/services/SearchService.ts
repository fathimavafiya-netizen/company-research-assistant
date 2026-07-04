import { searchPublicInfo, searchCompetitors } from '@/lib/serper';

export class SearchService {
  async getPublicDetails(companyName: string) {
    try {
      return await searchPublicInfo(companyName);
    } catch (error: any) {
      console.warn(`SearchService.getPublicDetails failed for ${companyName}:`, error.message);
      return {
        phone: undefined,
        address: undefined,
        founded: undefined,
        employees: undefined,
        headquarters: undefined,
        linkedin: undefined,
        wikipedia: undefined,
        crunchbase: undefined,
        snippets: [] as string[],
      };
    }
  }

  async getRawCompetitors(companyName: string) {
    try {
      return await searchCompetitors(companyName);
    } catch (error: any) {
      console.warn(`SearchService.getRawCompetitors failed for ${companyName}:`, error.message);
      return [] as { name: string; website: string; snippet: string }[];
    }
  }
}
export const searchService = new SearchService();
