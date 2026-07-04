import { NextRequest, NextResponse } from 'next/server';
import { DiscordUploadSchema } from '@/schemas/api';
import { uploadToDiscord } from '@/lib/discord';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate payload with Zod
    const validation = DiscordUploadSchema.safeParse(body);
    if (!validation.success) {
      const errorMsg = validation.error.issues.map(i => i.message).join(', ');
      return NextResponse.json(
        { error: `Invalid Discord payload: ${errorMsg}` },
        { status: 400 }
      );
    }

    const {
      applicantName,
      applicantEmail,
      companyName,
      companyWebsite,
      pdfBase64,
      botToken,
      channelId,
    } = validation.data;

    // Upload attachment
    await uploadToDiscord({
      applicantName,
      applicantEmail,
      companyName,
      companyWebsite,
      pdfBase64,
      botToken,
      channelId,
    });

    return NextResponse.json({ success: true, message: 'PDF report dispatched to Discord channel!' });
  } catch (error: any) {
    console.error('API/Discord Route failed:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to dispatch report file to Discord bot channel.' },
      { status: 500 }
    );
  }
}
