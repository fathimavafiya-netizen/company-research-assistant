import { NextResponse } from 'next/server';
import { getOpenRouterModels } from '@/lib/ai';

export async function GET() {
  try {
    const models = await getOpenRouterModels();
    return NextResponse.json(models);
  } catch (error: any) {
    console.error('API models route failed:', error);
    return NextResponse.json({ error: 'Failed to retrieve OpenRouter models' }, { status: 500 });
  }
}
