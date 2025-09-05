'use server';

/**
 * @fileOverview Content gap analysis AI agent.
 *
 * - contentGapAnalysis - A function that handles the content gap analysis process.
 * - ContentGapAnalysisInput - The input type for the contentGapAnalysis function.
 * - ContentGapAnalysisOutput - The return type for the contentGapAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContentGapAnalysisInputSchema = z.object({
  userWebsiteContent: z
    .string()
    .describe('The content of the user\'s website, derived from their sitemap URLs.'),
  competitorWebsiteContents: z
    .array(z.string())
    .describe('The content of the competitor websites, derived from their sitemap URLs.'),
});
export type ContentGapAnalysisInput = z.infer<typeof ContentGapAnalysisInputSchema>;

const ContentGapAnalysisOutputSchema = z.object({
  strategicThemes: z.array(z.string()).describe('High-level content themes where the user has an opportunity to outperform competitors.'),
  highOpportunityKeywords: z
    .array(z.string())
    .describe('Specific, high-impact keywords that competitors are ranking for but the user is not. These should represent a clear opportunity.'),
  suggestedArticleHeadlines: z
    .array(z.string())
    .describe('A list of compelling, SEO-optimized article headlines that target the identified gaps and are designed to be more comprehensive or engaging than competitor content.'),
});
export type ContentGapAnalysisOutput = z.infer<typeof ContentGapAnalysisOutputSchema>;

export async function contentGapAnalysis(input: ContentGapAnalysisInput): Promise<ContentGapAnalysisOutput> {
  return contentGapAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contentGapAnalysisPrompt',
  input: {schema: ContentGapAnalysisInputSchema},
  output: {schema: ContentGapAnalysisOutputSchema},
  prompt: `You are an expert SEO strategist and digital marketer with a talent for identifying content opportunities that lead to high search engine rankings. Your goal is to help a user de-rank their competitors by creating superior content.

You will analyze the sitemaps from the user's website and their competitors' websites to find strategic gaps. This isn't just about what's missing, but about what can be done better.

User Website Sitemap URLs:
{{{userWebsiteContent}}}

Competitor Website Sitemap URLs:
{{#each competitorWebsiteContents}}
  - {{{this}}}
{{/each}}

Based on this competitive analysis of the website structures, provide a strategic plan to outperform the competition:
1.  **Strategic Themes:** Identify broad, high-level content themes where the competitors are strong, but where there is an opportunity to create more comprehensive, in-depth, or uniquely valuable content. Look for topic clusters on competitor sites that the user lacks.
2.  **High-Opportunity Keywords:** Pinpoint specific keywords that competitors are successfully targeting based on their URL slugs and page structure. Focus on keywords that the user can realistically compete for and which indicate valuable user intent.
3.  **Suggested Article Headlines:** Propose a list of specific, compelling, and SEO-optimized article headlines. These headlines should directly target the identified themes and keywords, and be framed in a way that promises more value than the existing competitor articles.
`,
});

const contentGapAnalysisFlow = ai.defineFlow(
  {
    name: 'contentGapAnalysisFlow',
    inputSchema: ContentGapAnalysisInputSchema,
    outputSchema: ContentGapAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
