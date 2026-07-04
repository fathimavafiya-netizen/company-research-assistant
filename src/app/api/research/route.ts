import { NextRequest, NextResponse } from 'next/server';
import { ResearchInputSchema } from '@/schemas/api';
import { researchService } from '@/services/ResearchService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Zod validation of inputs
    const validation = ResearchInputSchema.safeParse(body);
    if (!validation.success) {
      const errorMsg = validation.error.issues.map(i => i.message).join(', ');
      return NextResponse.json(
        { error: `Invalid request payload: ${errorMsg}` },
        { status: 400 }
      );
    }

    const { query, model } = validation.data;

    console.log(`API/Research: Resolving audit for query "${query}" using model "${model || 'default'}"`);

    // Execute through ResearchService
    const result = await researchService.execute(query, model);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('API/Research Route encountered a failure:', error);
    
    // Provide user-friendly, descriptive messages instead of generic crash logs
    const msg = error.message || '';
    let friendlyMessage = 'An unexpected error occurred during company analysis.';
    let status = 500;

    if (msg.includes('SERPER_API_KEY') || msg.includes('OPENROUTER_API_KEY')) {
      friendlyMessage = 'Server configuration error: missing search or AI credentials. Please contact the administrator.';
      status = 503;
    } else if (msg.includes('could not be resolved')) {
      friendlyMessage = msg; // Use specific WebsiteResolver error
      status = 404;
    } else if (msg.includes('timeout') || msg.includes('timed out')) {
      friendlyMessage = 'The search pipeline or website crawl took too long and timed out. Please try again.';
      status = 504;
    } else if (msg.includes('AI analysis failed')) {
      friendlyMessage = 'The AI completion endpoint encountered an issue. Please retry or choose a different OpenRouter model.';
      status = 502;
    }

    return NextResponse.json({ error: friendlyMessage, details: msg }, { status });
  }
}
