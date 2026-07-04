import { z } from 'zod';

export const ResearchInputSchema = z.object({
  query: z.string().min(1, 'Query cannot be empty'),
  model: z.string().optional(),
});

export const DiscordUploadSchema = z.object({
  applicantName: z.string().min(1, 'Applicant Name is required'),
  applicantEmail: z.string().email('Invalid email address'),
  companyName: z.string().min(1, 'Company Name is required'),
  companyWebsite: z.string().min(1, 'Company Website is required'),
  pdfBase64: z.string().min(1, 'PDF file data is required'),
  botToken: z.string().min(1, 'Discord Bot Token is required'),
  channelId: z.string().min(1, 'Discord Channel ID is required'),
});

export type ResearchInput = z.infer<typeof ResearchInputSchema>;
export type DiscordUploadInput = z.infer<typeof DiscordUploadSchema>;
