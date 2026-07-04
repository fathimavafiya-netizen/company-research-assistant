import { z } from 'zod';

export const AICompetitorSchema = z.object({
  name: z.string().min(1, 'Competitor name cannot be empty'),
  website: z.string().default(''),
  industry: z.string().optional().default('General Business'),
  reason: z.string().optional().default('Offers competing solutions or products'),
});

export const AIResearchReportSchema = z.object({
  summary: z.string().min(10, 'Summary is too short'),
  industry: z.string().default('General Business'),
  founded: z.string().default('Not Found'),
  employees: z.string().default('Not Found'),
  headquarters: z.string().default('Not Found'),
  products: z.array(z.string()).default([]),
  pain_points: z.array(z.string()).default([]),
  competitors: z.array(AICompetitorSchema).default([]),
});

export type AICompetitor = z.infer<typeof AICompetitorSchema>;
export type AIResearchReport = z.infer<typeof AIResearchReportSchema>;
