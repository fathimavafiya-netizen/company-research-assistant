export interface DiscordUploadPayload {
  applicantName: string;
  applicantEmail: string;
  companyName: string;
  companyWebsite: string;
  pdfBase64: string;
  botToken: string;
  channelId: string;
}

/**
 * Uploads candidate details and the generated PDF report to a target Discord Channel
 */
export async function uploadToDiscord(payload: DiscordUploadPayload): Promise<void> {
  const {
    applicantName,
    applicantEmail,
    companyName,
    companyWebsite,
    pdfBase64,
    botToken,
    channelId,
  } = payload;

  if (!botToken || !channelId) {
    throw new Error('Discord Bot Token and Channel ID are required.');
  }

  const messageContent = `🤖 **New Company Report Generated** 🤖
---------------------------------------
👤 **Applicant Details:**
* **Name:** ${applicantName || 'Not configured'}
* **Email:** ${applicantEmail || 'Not configured'}

🏢 **Company Details:**
* **Name:** ${companyName}
* **Website:** ${companyWebsite}

📅 **Date:** ${new Date().toLocaleDateString()}
---------------------------------------
*The generated research PDF report has been attached below.*`;

  try {
    const formData = new FormData();
    
    // Discord message payload
    formData.append(
      'payload_json',
      JSON.stringify({
        content: messageContent,
      })
    );

    // Convert base64 back to binary data
    const pdfBuffer = Buffer.from(pdfBase64, 'base64');
    const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
    
    const safeCompanyName = companyName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    formData.append('files[0]', blob, `${safeCompanyName}_report.pdf`);

    console.log(`Discord Posting: Uploading PDF for ${companyName} to channel ${channelId}`);
    
    const response = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${botToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Discord API response error:', errorText);
      throw new Error(`Discord API returned status ${response.status}: ${errorText}`);
    }

    console.log('Discord upload successful!');
  } catch (error: any) {
    console.error('Error uploading to Discord:', error);
    throw new Error(`Discord Integration Failed: ${error.message}`);
  }
}
