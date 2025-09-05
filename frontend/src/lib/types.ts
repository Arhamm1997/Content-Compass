import type { ContentGapAnalysisOutput } from '@/ai/flows/content-gap-analysis';

export interface Competitor {
  id: string;
  url: string;
}

export type ContentGapResult = ContentGapAnalysisOutput;

export interface ContentCalendarEntry {
  [key: string]: string;
}

export type ContentCalendar = ContentCalendarEntry[];

export interface ParsedSitemapUrl {
  loc: string;
  lastmod?: string;
  imageCount: number;
}

export interface CompetitorSitemap {
  url:string;
  sitemap: ParsedSitemapUrl[] | string; // Can be parsed data or an error string
}
