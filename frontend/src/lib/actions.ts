
'use server';

import { contentGapAnalysis } from '@/ai/flows/content-gap-analysis';
import { generateContentCalendar } from '@/ai/flows/generate-content-calendar';
import { parseMarkdownTable } from '@/lib/markdown-table-parser';
import type { ContentGapResult, ContentCalendar, CompetitorSitemap, ParsedSitemapUrl } from '@/lib/types';
import { z } from 'zod';

const UrlSchema = z.string().url({ message: "Invalid URL format." });

function parseSitemapXml(xml: string): ParsedSitemapUrl[] | string {
    try {
        const urls: ParsedSitemapUrl[] = [];
        // This regex is more robust and handles various XML namespaces.
        const urlBlocks = xml.match(/<url>[\s\S]*?<\/url>/g) || [];

        if (urlBlocks.length === 0) {
            return "Could not find <url> blocks in the XML content.";
        }

        for (const block of urlBlocks) {
            const locMatch = block.match(/<loc>([^<]+)<\/loc>/);
            const lastmodMatch = block.match(/<lastmod>([^<]+)<\/lastmod>/);
            // This regex correctly looks for <image:image> which is a common format.
            const imageMatches = block.match(/<image:image>/g) || [];

            if (locMatch) {
                urls.push({
                    loc: locMatch[1],
                    lastmod: lastmodMatch ? new Date(lastmodMatch[1]).toLocaleString() : 'N/A',
                    imageCount: imageMatches.length,
                });
            }
        }
        return urls;
    } catch (e) {
        if (e instanceof Error) {
            return `Error parsing sitemap XML: ${e.message}`;
        }
        return 'An unknown error occurred during XML parsing.';
    }
}


export async function analyzeContent(
  userUrl: string,
  competitorUrls: string[]
): Promise<{
  analysisResult: ContentGapResult;
  contentCalendar: ContentCalendar;
  sitemaps: CompetitorSitemap[];
  error?: string;
}> {
  try {
    const allUrls = [userUrl, ...competitorUrls];
    allUrls.forEach(url => UrlSchema.parse(url));

    const sitemapPromises = allUrls.map(url => fetchSitemap(url));
    const sitemapResults = await Promise.all(sitemapPromises);

    const sitemaps: CompetitorSitemap[] = allUrls.map((url, i) => {
      const result = sitemapResults[i];
      if (result.error || !result.sitemap) {
        return {
          url,
          sitemap: result.error || 'Sitemap not found.',
        };
      }
      return {
        url,
        sitemap: parseSitemapXml(result.sitemap),
      };
    });
    
    const userSitemapData = sitemaps[0];
    const competitorSitemapsData = sitemaps.slice(1);
    
    const formatSitemapForAnalysis = (sitemap: CompetitorSitemap): string => {
        if (typeof sitemap.sitemap === 'string') {
            return `Sitemap for ${sitemap.url} could not be analyzed. Error: ${sitemap.sitemap}`;
        }
        return `Sitemap for ${sitemap.url} contains the following pages:\n- ${sitemap.sitemap.map(u => u.loc).join('\n- ')}`;
    };

    const userWebsiteContent = formatSitemapForAnalysis(userSitemapData);
    const competitorWebsiteContents = competitorSitemapsData.map(formatSitemapForAnalysis);


    const analysisResult = await contentGapAnalysis({
      userWebsiteContent,
      competitorWebsiteContents,
    });

    const analysisSummary = `
      Based on the analysis of user's website sitemap from ${userUrl} and competitors at ${competitorUrls.join(', ')}:
      Strategic Themes: ${analysisResult.strategicThemes.join(', ')}.
      High-Opportunity Keywords: ${analysisResult.highOpportunityKeywords.join(', ')}.
      Suggested Article Headlines: ${analysisResult.suggestedArticleHeadlines.join(', ')}.
    `;

    const calendarResult = await generateContentCalendar({
      contentGapAnalysis: analysisSummary,
    });
    const contentCalendar = parseMarkdownTable(calendarResult.contentCalendar);
    
    return { analysisResult, contentCalendar, sitemaps };
  } catch (e) {
    console.error(e);
    let errorMessage = 'An unexpected error occurred.';
    if (e instanceof z.ZodError) {
        errorMessage = e.errors.map(err => err.message).join(' ');
    } else if (e instanceof Error) {
        errorMessage = e.message;
    }
    
    return {
        analysisResult: { strategicThemes: [], highOpportunityKeywords: [], suggestedArticleHeadlines: [] },
        contentCalendar: [],
        sitemaps: [],
        error: `Failed to analyze content: ${errorMessage}`
    };
  }
}

async function fetchSitemapContent(url: string): Promise<string> {
    const response = await fetch(url, { headers: { 'Accept': 'application/xml, text/xml', 'User-Agent': 'ContentCompassBot/1.0' } });
    if (!response.ok) {
        throw new Error(`Failed to fetch sitemap from ${url} with status ${response.status}`);
    }
    return response.text();
}

export async function fetchSitemap(url: string): Promise<{ sitemap: string | null; error: string | null; }> {
  try {
    UrlSchema.parse(url);

    const getSitemapUrlFromRobots = async (): Promise<string | null> => {
        try {
            const robotsUrl = new URL('/robots.txt', url).toString();
            const robotsRes = await fetch(robotsUrl);
            if (robotsRes.ok) {
                const robotsTxt = await robotsRes.text();
                const sitemapLine = robotsTxt.split('\n').find(line => line.toLowerCase().startsWith('sitemap:'));
                if (sitemapLine) {
                    return sitemapLine.substring(sitemapLine.indexOf(':') + 1).trim();
                }
            }
        } catch (e) { /* ignore */ }
        return null;
    };

    const commonSitemapPaths = [
      'sitemap_index.xml',
      'sitemap.xml',
      'post-sitemap.xml',
      'page-sitemap.xml',
      'page-sitemap1.xml',
      'page-sitemap2.xml',
      'page-sitemap3.xml',
      'page-sitemap4.xml',
      'location-sitemap.xml',
      'local-sitemap.xml',
    ];

    let potentialSitemapUrls: string[] = [];
    
    const robotsSitemap = await getSitemapUrlFromRobots();
    if (robotsSitemap) {
        potentialSitemapUrls.unshift(robotsSitemap); // Prioritize robots.txt
    }
    potentialSitemapUrls.push(...commonSitemapPaths.map(path => new URL(path, url).toString()));
    
    for (const sitemapUrl of potentialSitemapUrls) {
        try {
            let content = await fetchSitemapContent(sitemapUrl);
            
            if (content.includes('<sitemapindex')) {
                const sitemapLocations = content.match(/<loc>(.*?)<\/loc>/g) || [];
                if (sitemapLocations.length > 0) {
                    const nestedSitemapPromises = sitemapLocations.map(loc => {
                        const nestedUrl = loc.replace(/<loc>|<\/loc>/g, '');
                        return fetchSitemapContent(nestedUrl);
                    });
                    const nestedSitemaps = await Promise.all(nestedSitemapPromises);
                    
                    const combinedUrlBlocks = nestedSitemaps.map(s => {
                        const urlsetMatch = s.match(/<urlset[^>]*>([\s\S]*)<\/urlset>/);
                        return urlsetMatch ? urlsetMatch[1] : '';
                    }).join('');

                    content = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${combinedUrlBlocks}</urlset>`;
                }
            }
            
            return { sitemap: content, error: null };

        } catch (e) {
            // Ignore fetch errors for individual paths and continue trying others
        }
    }
    
    throw new Error(`Could not find a sitemap. Tried common paths and robots.txt.`);

  } catch (e) {
    console.error(e);
    let errorMessage = 'An unexpected error occurred while fetching the sitemap.';
    if (e instanceof z.ZodError) {
      errorMessage = e.errors.map(err => err.message).join(' ');
    } else if (e instanceof Error) {
      errorMessage = e.message;
    }
    return { sitemap: null, error: errorMessage };
  }
}

    
