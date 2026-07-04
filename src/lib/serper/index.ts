import axios from 'axios';
import { CONFIG } from '@/config';

const SERPER_API_KEY = process.env.SERPER_API_KEY;

interface SerperOrganicResult {
  title: string;
  link: string;
  snippet: string;
}

interface SerperKnowledgeGraph {
  title?: string;
  type?: string;
  description?: string;
  phone?: string;
  address?: string;
  website?: string;
  founded?: string;
  employees?: string;
  headquarters?: string;
}

interface SerperResponse {
  organic: SerperOrganicResult[];
  knowledgeGraph?: SerperKnowledgeGraph;
}

/**
 * Perform a single Serper search query with a strict timeout
 */
async function serperSearch(query: string): Promise<SerperResponse> {
  if (!SERPER_API_KEY) {
    throw new Error('SERPER_API_KEY is not defined in environment variables');
  }

  try {
    const response = await axios.post<SerperResponse>(
      'https://google.serper.dev/search',
      { q: query },
      {
        headers: {
          'X-API-KEY': SERPER_API_KEY,
          'Content-Type': 'application/json',
        },
        timeout: CONFIG.TIMEOUTS.SERPER, // 10 seconds timeout
      }
    );
    return response.data;
  } catch (error: any) {
    console.warn(`Serper query "${query}" failed or timed out: ${error.message}`);
    return { organic: [] };
  }
}

/**
 * Finds the official website of a company
 */
export async function findOfficialWebsite(query: string): Promise<string | null> {
  // If it's already a URL, return it normalized
  if (/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/.test(query)) {
    return query.startsWith('http') ? query : `https://${query}`;
  }

  console.log(`Resolving official website for: ${query}`);
  const data = await serperSearch(`${query} official website`);

  if (data.knowledgeGraph?.website) {
    return data.knowledgeGraph.website;
  }

  if (data.organic && data.organic.length > 0) {
    for (const result of data.organic) {
      const url = result.link;
      if (
        !url.includes('wikipedia.org') &&
        !url.includes('linkedin.com') &&
        !url.includes('crunchbase.com') &&
        !url.includes('twitter.com') &&
        !url.includes('facebook.com') &&
        !url.includes('youtube.com')
      ) {
        return url;
      }
    }
    return data.organic[0].link;
  }

  return null;
}

/**
 * Enhanced Search Pipeline: Gathers public details concurrently using several queries
 */
export async function searchPublicInfo(
  companyName: string
): Promise<{
  phone?: string;
  address?: string;
  founded?: string;
  employees?: string;
  headquarters?: string;
  linkedin?: string;
  wikipedia?: string;
  crunchbase?: string;
  snippets: string[];
}> {
  console.log(`Executing multi-query Search Pipeline for: ${companyName}`);
  
  // Define parallel search queries
  const queries = {
    contact: `${companyName} corporate contact phone number headquarters address`,
    wiki: `${companyName} Wikipedia Crunchbase LinkedIn`,
    products: `${companyName} core products services solutions key features`,
    headquarters: `${companyName} headquarters location office address`,
  };

  // Run all queries in parallel
  const [contactRes, wikiRes, productsRes, headquartersRes] = await Promise.all([
    serperSearch(queries.contact),
    serperSearch(queries.wiki),
    serperSearch(queries.products),
    serperSearch(queries.headquarters),
  ]);

  // Aggregate knowledgeGraph attributes across all search results
  const mergeKG = {
    ...contactRes.knowledgeGraph,
    ...headquartersRes.knowledgeGraph,
  };

  const phone = mergeKG.phone;
  const address = mergeKG.address || mergeKG.headquarters;
  const founded = mergeKG.founded;
  const employees = mergeKG.employees;
  const headquarters = mergeKG.headquarters || mergeKG.address;

  // Extract organic links for citations & socials
  let linkedin = '';
  let wikipedia = '';
  let crunchbase = '';

  const allOrganic = [
    ...(contactRes.organic || []),
    ...(wikiRes.organic || []),
    ...(productsRes.organic || []),
    ...(headquartersRes.organic || []),
  ];

  const snippets: string[] = [];

  for (const result of allOrganic) {
    snippets.push(`${result.title}: ${result.snippet}`);
    const url = result.link.toLowerCase();
    
    if (url.includes('linkedin.com/company/') && !linkedin) {
      linkedin = result.link;
    } else if (url.includes('wikipedia.org/wiki/') && !wikipedia) {
      wikipedia = result.link;
    } else if (url.includes('crunchbase.com/organization/') && !crunchbase) {
      crunchbase = result.link;
    }
  }

  return {
    phone,
    address,
    founded,
    employees,
    headquarters,
    linkedin: linkedin || undefined,
    wikipedia: wikipedia || undefined,
    crunchbase: crunchbase || undefined,
    snippets: Array.from(new Set(snippets)).slice(0, 15), // Limit duplicates, max 15 snippets
  };
}

/**
 * Searches Serper for top competitors of a company
 */
export async function searchCompetitors(
  companyName: string
): Promise<{ name: string; website: string; snippet: string }[]> {
  console.log(`Searching competitors search for: ${companyName}`);
  const query = `top competitors of ${companyName}`;
  const data = await serperSearch(query);

  const competitors: { name: string; website: string; snippet: string }[] = [];

  if (data.organic) {
    for (const result of data.organic.slice(0, 6)) {
      competitors.push({
        name: result.title,
        website: result.link,
        snippet: result.snippet,
      });
    }
  }

  return competitors;
}
