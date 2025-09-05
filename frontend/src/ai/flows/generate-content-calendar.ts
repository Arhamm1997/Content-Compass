
'use server';

/**
 * @fileOverview A content calendar generation AI agent.
 *
 * - generateContentCalendar - A function that handles the content calendar generation process.
 * - GenerateContentCalendarInput - The input type for the generateContentCalendar function.
 * - GenerateContentCalendarOutput - The return type for the generateContentCalendar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateContentCalendarInputSchema = z.object({
  contentGapAnalysis: z
    .string()
    .describe('The strategic content gap analysis result, including themes, keywords, and suggested headlines.'),
});
export type GenerateContentCalendarInput = z.infer<typeof GenerateContentCalendarInputSchema>;

const GenerateContentCalendarOutputSchema = z.object({
  contentCalendar: z
    .string()
    .describe('The generated content calendar in markdown format.'),
});
export type GenerateContentCalendarOutput = z.infer<typeof GenerateContentCalendarOutputSchema>;

export async function generateContentCalendar(input: GenerateContentCalendarInput): Promise<GenerateContentCalendarOutput> {
  return generateContentCalendarFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateContentCalendarPrompt',
  input: {schema: GenerateContentCalendarInputSchema},
  output: {schema: GenerateContentCalendarOutputSchema},
  prompt: `You are an AI expert in content creation and SEO. Your task is to build a strategic content calendar designed to help a user outrank their competitors and capture their traffic.

Based on the strategic content gap analysis provided, generate a content calendar in markdown table format. This calendar is the action plan to dominate the search rankings for the identified opportunities.

The content calendar must include the following columns:
- DATE: Suggested date for content publishing. Create a logical schedule with exact dates (e.g., YYYY-MM-DD), starting from tomorrow's date and posting every 2-3 days.
- TOPIC: The content topic, derived from the suggested headlines. Make it compelling.
- FOCUS: The primary goal (e.g., Outrank Competitor A on X topic, Capture "Y" keyword). This should be strategic.
- TYPE: The most effective content type (e.g., Ultimate Guide, Case Study, Comparison, Video Tutorial).
- STATUS: Set the initial status to "Draft".
- TARGETED KEYWORDS: Primary and secondary keywords to target. Be specific.
- CTA (Call-to-Action): A clear, compelling action for the audience (e.g., 'Download the Checklist', 'Request a Demo').
- INTERNAL LINK TO: Suggest an existing or future page on the user's site to link to for building topic authority.
- NOTES: Actionable advice for creating the content (e.g., 'Include 3 expert quotes', 'Create a custom infographic', 'Analyze competitor's top 3 pages and create something 10x better').

Strategic Content Gap Analysis:
{{{contentGapAnalysis}}}

Now, create the markdown table for the content calendar. Ensure it is ambitious and provides a clear path to ranking higher than the competition. Make the notes and focus areas extremely specific and actionable.
  `,
});

const generateContentCalendarFlow = ai.defineFlow(
  {
    name: 'generateContentCalendarFlow',
    inputSchema: GenerateContentCalendarInputSchema,
    outputSchema: GenerateContentCalendarOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
