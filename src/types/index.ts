export interface AttributedValue<T> {
  value: T;
  source: string;
}

export interface Competitor {
  name: string;
  website: string;
  industry?: string;
  reason?: string;
}

export interface CompanyInfo {
  name: AttributedValue<string>;
  website: AttributedValue<string>;
  phone: AttributedValue<string>;
  address: AttributedValue<string>;
  industry: AttributedValue<string>;
  founded: AttributedValue<string>;
  employees: AttributedValue<string>;
  headquarters: AttributedValue<string>;
  summary: AttributedValue<string>;
  products: AttributedValue<string[]>;
  pain_points: AttributedValue<string[]>;
  competitors: AttributedValue<Competitor[]>;
}

export interface CrawledPage {
  url: string;
  title: string;
  content: string;
}

export interface ResearchProgress {
  step:
    | 'idle'
    | 'searching'
    | 'finding_website'
    | 'crawling'
    | 'extracting'
    | 'analyzing'
    | 'competitors'
    | 'generating_pdf'
    | 'sending_discord'
    | 'done'
    | 'error';
  message: string;
  percentage: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  companyInfo?: CompanyInfo;
  sources?: string[];
  isStreaming?: boolean;
  pdfBase64?: string;
}

export interface ResearchHistoryItem {
  id: string;
  companyName: string;
  website: string;
  timestamp: string;
  data: CompanyInfo;
  pdfBase64?: string;
}
