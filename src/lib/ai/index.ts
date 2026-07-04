import axios from 'axios';
import { CONFIG } from '@/config';
import { AIResearchReport, AIResearchReportSchema } from '@/schemas/research';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export interface OpenRouterModel {
  id: string;
  name: string;
  context_length?: number;
}

const DEFAULT_MODELS: OpenRouterModel[] = [
  { id: 'google/gemini-2.5-flash', name: 'Google: Gemini 2.5 Flash' },
  { id: 'google/gemini-2.5-pro', name: 'Google: Gemini 2.5 Pro' },
  { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B Instruct (Free)' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek: DeepSeek V3' },
  { id: 'anthropic/claude-3.5-sonnet', name: 'Anthropic: Claude 3.5 Sonnet' },
  { id: 'openai/gpt-4o-mini', name: 'OpenAI: GPT-4o Mini' },
  { id: 'openai/gpt-4o', name: 'OpenAI: GPT-4o' },
];

// In-memory cache for OpenRouter models list
let cachedModels: OpenRouterModel[] | null = null;

/**
 * Fetches OpenRouter models list (with session caching)
 */
export async function getOpenRouterModels(): Promise<OpenRouterModel[]> {
  if (cachedModels) {
    console.log('AI MODELS: Using cached list');
    return cachedModels;
  }

  try {
    const response = await axios.get('https://openrouter.ai/api/v1/models', {
      headers: { 'Accept': 'application/json' },
      timeout: 8000,
    });
    
    if (response.data && Array.isArray(response.data.data)) {
      const models = response.data.data.map((m: any) => ({
        id: m.id,
        name: m.name || m.id,
        context_length: m.context_length || 0,
      }));
      cachedModels = models.sort((a: OpenRouterModel, b: OpenRouterModel) => {
        const aFree = a.id.includes(':free');
        const bFree = b.id.includes(':free');
        if (aFree && !bFree) return -1;
        if (!aFree && bFree) return 1;
        return a.name.localeCompare(b.name);
      });
      return cachedModels!;
    }
    return DEFAULT_MODELS;
  } catch (error) {
    console.warn('Failed to fetch OpenRouter models, returning defaults:', error);
    return DEFAULT_MODELS;
  }
}

/**
 * Normalizes and validates the AI response text via Zod, with retries and fallbacks
 */
function validateAndParseAIResponse(rawText: string): AIResearchReport {
  let cleanText = rawText.trim();
  
  // Strip Markdown JSON fences if present
  const jsonMatch = cleanText.match(/```json\s*([\s\S]*?)\s*```/);
  if (jsonMatch && jsonMatch[1]) {
    cleanText = jsonMatch[1].trim();
  } else {
    const genericMatch = cleanText.match(/```\s*([\s\S]*?)\s*```/);
    if (genericMatch && genericMatch[1]) {
      cleanText = genericMatch[1].trim();
    }
  }

  try {
    const parsedObj = JSON.parse(cleanText);
    // Validate via Zod
    return AIResearchReportSchema.parse(parsedObj);
  } catch (error: any) {
    console.error('Zod parsing or JSON validation failed for AI output:', error.message);
    throw new Error('AI returned an invalid JSON object schema');
  }
}

/**
 * Runs company data analysis using OpenRouter API
 */
export async function analyzeCompanyData(
  companyData: {
    name: string;
    website: string;
    phone?: string;
    address?: string;
    crawledContent: string;
    publicInfo: string[];
    rawCompetitors: { name: string; website: string; snippet: string }[];
  },
  model: string = CONFIG.AI.DEFAULT_MODEL
): Promise<AIResearchReport> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not defined in environment variables');
  }

  const systemPrompt = `You are an expert business analyst and research assistant.
Your task is to analyze the provided company information and return a professional, structured JSON report.

You MUST respond ONLY with a valid JSON object matching the schema below. No conversational introduction or explanation text outside the JSON.

JSON Schema:
{
  "summary": "A detailed multi-paragraph Markdown summary of the company. Describe who they are, their core mission, size (if available), target audience, and business context.",
  "industry": "Primary Industry Name",
  "founded": "Founded Year (e.g. 2010), or 'Not Found'",
  "employees": "Estimated employee size or range (e.g. 100-500), or 'Not Found'",
  "headquarters": "Primary headquarters city/country, or 'Not Found'",
  "products": [
    "Product or Service 1",
    "Product or Service 2"
  ],
  "pain_points": [
    "AI-Generated Pain Point 1 (A challenge they face, e.g. tech debt, high competition, scaling issues, pricing pressures)",
    "AI-Generated Pain Point 2"
  ],
  "competitors": [
    {
      "name": "Competitor Company Name",
      "website": "Competitor Website URL",
      "industry": "Competitor Industry Name",
      "reason": "Clear explanation of why they compete with this company"
    }
  ]
}

Guidelines for Competitors:
1. Examine the list of 'Raw Competitors' provided from web searches.
2. Select the top 3-5 real competitors.
3. For each competitor, provide their name, website, primary industry, and the specific reason why they compete.
4. If the Raw Competitors list is empty or inaccurate, suggest real competitors based on your general knowledge of the industry.`;

  const userContent = `Here is the data collected for the company:

Company Name: ${companyData.name}
Website: ${companyData.website}
Phone: ${companyData.phone || 'Not found'}
Address: ${companyData.address || 'Not found'}

--- CRAWLED WEBSITE CONTENT ---
${companyData.crawledContent}

--- PUBLIC WEB SEARCH INFO ---
${companyData.publicInfo.join('\n')}

--- RAW COMPETITORS FROM WEB SEARCH ---
${companyData.rawCompetitors.map(c => `- ${c.name} (${c.website}): ${c.snippet}`).join('\n')}

Please analyze this company and provide the JSON report.`;

  const makeRequest = async () => {
    return await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'https://github.com/relu-consultancy/company-research-assistant',
          'X-Title': 'Company Research Assistant',
          'Content-Type': 'application/json',
        },
        timeout: CONFIG.TIMEOUTS.OPENROUTER, // 30 seconds timeout
      }
    );
  };

  // Run with 1 retry on Zod parse failure, then fallback safely
  try {
    const response = await makeRequest();
    return validateAndParseAIResponse(response.data.choices[0].message.content);
  } catch (error: any) {
    console.warn('AI analysis attempt failed, retrying once...', error.message);
    try {
      const response = await makeRequest();
      return validateAndParseAIResponse(response.data.choices[0].message.content);
    } catch (retryError: any) {
      console.error('AI analysis second attempt failed. Using robust fallback:', retryError.message);
      
      // Return a safe fallback object that matches the Zod Schema
      return {
        summary: `### Analysis Fallback\nAI analysis could not complete within timeouts or failed to parse. Below is the aggregated search metadata compiled on this company.\n\n**Company Name**: ${companyData.name}\n**Website**: ${companyData.website}`,
        industry: 'General Business',
        founded: 'Not Found',
        employees: 'Not Found',
        headquarters: 'Not Found',
        products: ['Verify products on website: ' + companyData.website],
        pain_points: [
          'AI analysis service encountered a processing timeout.',
          'Review company details directly on their corporate portal.',
        ],
        competitors: companyData.rawCompetitors.slice(0, 3).map(c => ({
          name: c.name.replace(/official website/i, '').split('-')[0].trim(),
          website: c.website,
          industry: 'General Business',
          reason: 'Identified as a public competitor via Serper search references.',
        })),
      };
    }
  }
}
