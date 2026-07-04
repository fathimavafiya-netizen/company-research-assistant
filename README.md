# AI-Powered Company Research Assistant (Corporate Audit Engine)

A high-performance, single-project Next.js 15 application designed to conduct deep business intelligence audits. The engine accepts a company name or website URL, discovers and crawls the target domain using a **priority-scored BFS crawling algorithm**, queries Serper.dev for public metadata and competitors, validates inputs and outputs via **Zod schemas**, runs AI reasoning models on OpenRouter, and compiles professional, attributed PDF reports server-side using `@react-pdf/renderer` inside a serverless environment to prevent device lag and CORS issues.

Built for the **Relu Consultancy AI & Automation Developer Hackathon**.

---

## 🚀 System Architecture & Flow

### 1. High-Level Architecture Flowchart

```mermaid
graph TD
    A[Client User Interface] -->|1. Validate Input - Zod| B[Next.js API Route /api/research]
    B -->|2. Orchestrate| C[ResearchService]
    C -->|3. Locate Domain| D[WebsiteResolver]
    D -->|4. Resolve URL| C
    
    rect rgb(30, 41, 59)
        C -.->|5a. BFS Scored Crawl| E[CrawlService]
        C -.->|5b. Multi-Query Search| F[SearchService]
        C -.->|5c. Competitor Retrieval| F
    end
    
    E -->|Clean & Rank Context| C
    F -->|HQ, Phone, Metadata| C
    F -->|Raw Competitors list| C
    
    C -->|6. Aggregated JSON payload| G[AIService]
    G -->|7. OpenRouter completions| H[OpenRouter API]
    H -->|8. Raw JSON response| G
    G -->|9. Zod Output Validation & Parse| C
    C -->|10. Wrap Sources| I[ResponseBuilder]
    I -->|11. Attributed CompanyInfo| C
    C -->|12. Render to Buffer| J[PDFService]
    J -->|13. Compile base64 PDF| C
    C -->|14. Completed payload| B
    B -->|15. Return JSON + base64 PDF| A
    A -->|16. Instant Download| K[Download Link]
    A -->|17. Multipart Delivery| L[Discord Bot API]
```

### 2. Service Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Client as User Interface
    participant Route as /api/research
    participant Orch as ResearchService
    participant Resolver as WebsiteResolver
    participant Crawl as CrawlService
    participant Search as SearchService
    participant AI as AIService
    participant PDF as PDFService
    
    Client->>Route: POST /research (query, model)
    Route->>Route: Validate inputs with Zod (5%)
    Route->>Orch: execute(query, model)
    Orch->>Resolver: resolve(query)
    Resolver-->>Orch: official website URL (15%)
    
    Note over Orch, Search: Concurrently invoke crawl & searches (Promise.all)
    par Crawl Website
        Orch->>Crawl: execute(url) [BFS priority score]
        Crawl-->>Orch: pages list & text (50%)
    and Search Metadata
        Orch->>Search: getPublicDetails(name)
        Search-->>Orch: address, phone, snippets (30%)
    and Search Competitors
        Orch->>Search: getRawCompetitors(name)
        Search-->>Orch: raw competitors list (30%)
    end
    
    Orch->>Orch: Context-limit text payload (60%)
    Orch->>AI: analyze(mergedData, model)
    AI->>AI: Zod parse AI response (retry once on format failure)
    AI-->>Orch: validated JSON (70%)
    
    Orch->>Orch: Filter competitors (85%)
    Orch->>PDF: generateBase64(companyInfo)
    PDF-->>Orch: base64 PDF string (95%)
    
    Orch-->>Route: research result object
    Route-->>Client: 200 OK JSON (100% Ready)
```

---

## 📂 Codebase Folder Structure

```text
company-research-assistant/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── discord/
│   │   │   │   └── route.ts         # Handles PDF attachments delivery to Discord bot
│   │   │   ├── models/
│   │   │   │   └── route.ts         # CORS-safe OpenRouter models retrieval
│   │   │   └── research/
│   │   │       └── route.ts         # Lightweight API gateway orchestrator
│   │   ├── layout.tsx             # HTML frame, Geist fonts, global Sonner toaster
│   │   ├── page.tsx               # Main chat view and state coordinator
│   │   └── globals.css            # Tailwind directives and custom scrollbar classes
│   ├── components/
│   │   ├── ui/                    # shadcn components (button, input, select, label, dialog)
│   │   ├── ChatBubble.tsx         # Conversation renderer (handles instant downloads)
│   │   ├── ChatWindow.tsx         # Chat feed, quick suggest chips, input bar
│   │   ├── CompanyCard.tsx        # High-fidelity dashboard & source attributions
│   │   ├── CompetitorCard.tsx     # Competitor lists, industries, and reasons
│   │   ├── DiscordSettings.tsx    # Sidebar settings page (persists in localStorage)
│   │   ├── ModelSelector.tsx      # Models selector (cached client-side)
│   │   ├── ProgressCard.tsx       # Framer Motion progress tickers (percentage-bound)
│   │   └── Sidebar.tsx            # Navigation panel (audit history, models, Discord configs)
│   ├── config/
│   │   └── index.ts               # Centralized CONFIG (timeouts, crawler limits, scoring weights)
│   ├── lib/                       # Utility APIs connectors
│   │   ├── ai/
│   │   │   └── index.ts           # OpenRouter completion and fallback lists
│   │   ├── crawler/
│   │   │   └── index.ts           # BFS Priority Crawler, cleaning, and context limiters
│   │   ├── discord/
│   │   │   └── index.ts           # Discord REST multipart uploader
│   │   ├── pdf/
│   │   │   └── index.tsx          # Server-rendered react-pdf template
│   │   └── serper/
│   │       └── index.ts           # Multi-query search aggregator
│   ├── services/                  # Decoupled business logic
│   │   ├── AIService.ts
│   │   ├── CrawlService.ts
│   │   ├── PDFService.ts
│   │   ├── ResearchService.ts     # Main orchestrator service
│   │   ├── ResponseBuilder.ts     # Constructs attributed variables
│   │   ├── SearchService.ts
│   │   └── WebsiteResolver.ts
│   ├── schemas/                   # Zod verification boundaries
│   │   ├── api.ts                 # Validate client inputs
│   │   └── research.ts            # Validates & default-normalizes AI outputs
│   └── types/
│       └── index.ts               # Shared TypeScript typings
├── .env.local                     # Environment variables configurations
├── package.json                   # Project scripts and dependencies
└── tsconfig.json                  # TypeScript compiler settings
```

---

## ⚙️ Environment Variables Documentation

Create a `.env.local` file in the root of the project to run:

```bash
# Serper.dev API Key for Google Search queries (Get one at https://serper.dev/)
SERPER_API_KEY=your_serper_api_key_here

# OpenRouter API Key for AI Reasoning (Get one at https://openrouter.ai/)
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

---

## 🛠️ Verification & Development Running

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Verify Production Build Compiler
Confirm compile and build integrity:
```bash
npm run build
```

---

## ✨ Features Implemented

### 1. Advanced Link Scoring Crawler & Cleaning
- **Intelligent link prioritization**: Scores discovered internal links using both URL keywords and link anchor text (e.g. Solutions = +10, Careers = -10). The BFS queue is sorted dynamically so the most informative pages are audited first.
- **Context Limiting**: Strips nav layers, footers, duplicate paragraphs, scripts, and stylesheet tags. Merges clean text and trims it to a maximum of 15 KB before feeding into OpenRouter to save token limits and optimize context focus.
- **Session Caching**: Stores crawl data in server memory maps and client cache variables to provide instant responses on repeat searches.

### 2. Multi-Query Serper Search Pipeline
- Invokes parallel Serper search queries (`official website`, `headquarters address`, `phone number`, `products`, `competitors`) with safety timeouts.
- Aggregates snippets and parses values inside a unified model context.

### 3. Decoupled Service Architecture
- Moving orchestrations into decoupled service files (`ResearchService`, `WebsiteResolver`, etc.) for maintainability, isolating endpoints, and speeding up execution with concurrent task handlers (`Promise.all`).

### 4. Zod AI Validation & Normalization
- Enforces strict JSON formats from OpenRouter and parses them using Zod schemas. If the model outputs malformed schemas, the app retries once. On subsequent failure, it automatically maps values to robust default fallbacks.

### 5. Server-rendered A4 PDF Reports
- Generates the complete PDF report server-side using `@react-pdf/renderer` to prevent browser freezes, speed up page loading on mobile devices, and streamline Discord bot uploading by passing pre-rendered Base64 streams.

### 6. Attributed Source Citations
- Renders item-level source tags indicating where each information piece originated (e.g., website contact page, Google Knowledge Graph, or AI analysis). Showcases checkbox citations for Wikipedia, LinkedIn, Crunchbase, and Serper.

---

## ⚠️ Known Limitations & Future Improvements

1. **Crawl Depth Blocks**: Certain websites protected by advanced firewalls (like Cloudflare, Captchas) may block Axios requests. 
   - *Future Improvement*: Add a rotating proxy list or integrate a scraper API (like ScrapingBee) to bypass bot protection systems.
2. **Serverless Limits**: Dynamic API routes on the Vercel hobby tier are capped at a 10-second timeout.
   - *Future Improvement*: Convert the long-running research service into a polling background task using a queue (e.g., Upstash QStash) and Server Sent Events (SSE) to update percentage states in real-time.
