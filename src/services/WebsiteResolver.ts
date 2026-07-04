import { findOfficialWebsite } from '@/lib/serper';

export class WebsiteResolver {
  async resolve(query: string): Promise<string> {
    try {
      const resolved = await findOfficialWebsite(query);
      if (!resolved) {
        throw new Error(`Official website for "${query}" could not be resolved. Please verify the spelling or provide the URL directly.`);
      }
      return resolved;
    } catch (error: any) {
      console.error('WebsiteResolver failed:', error.message);
      throw new Error(error.message || 'Search integration failed while trying to locate official website.');
    }
  }
}
export const websiteResolver = new WebsiteResolver();
