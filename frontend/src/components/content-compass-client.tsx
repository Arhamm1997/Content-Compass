
'use client';

import { useState } from 'react';
import type { Competitor, ContentGapResult, ContentCalendar, CompetitorSitemap, ContentCalendarEntry } from '@/lib/types';
import { analyzeContent } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import Papa from 'papaparse';

import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, PlusCircle, Trash2, Loader2, BarChart2, Calendar, Lightbulb, FileText, Target, Zap, TrendingUp, Clipboard, FileDown } from 'lucide-react';
import { SitemapViewer } from './sitemap-viewer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ParsedSitemapViewer } from './parsed-sitemap-viewer';


export function ContentCompassClient() {
  const { toast } = useToast();
  const [userUrl, setUserUrl] = useState<string>('https://my-website.com');
  const [competitors, setCompetitors] = useState<Competitor[]>([
    { id: uuidv4(), url: 'https://competitor-a.com' },
    { id: uuidv4(), url: 'https://competitor-b.com' },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<ContentGapResult | null>(null);
  const [contentCalendar, setContentCalendar] = useState<ContentCalendar | null>(null);
  const [sitemaps, setSitemaps] = useState<CompetitorSitemap[]>([]);


  const handleAddCompetitor = () => {
    setCompetitors([...competitors, { id: uuidv4(), url: '' }]);
  };

  const handleRemoveCompetitor = (id: string) => {
    setCompetitors(competitors.filter((c) => c.id !== id));
  };

  const handleCompetitorUrlChange = (id: string, value: string) => {
    setCompetitors(competitors.map((c) => (c.id === id ? { ...c, url: value } : c)));
  };

  const handleSubmit = async () => {
    if (!userUrl || competitors.some((c) => !c.url)) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in your URL and all competitor URLs.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    setContentCalendar(null);
    setSitemaps([]);

    const result = await analyzeContent(userUrl, competitors.map((c) => c.url));

    if (result.error) {
      toast({
        title: 'Analysis Failed',
        description: result.error,
        variant: 'destructive',
      });
      setAnalysisResult({ strategicThemes: [], highOpportunityKeywords: [], suggestedArticleHeadlines: [] });
    } else {
      setAnalysisResult(result.analysisResult);
      setContentCalendar(result.contentCalendar);
      setSitemaps(result.sitemaps);
      toast({
        title: 'Analysis Complete!',
        description: 'Strategic content plan and sitemaps have been generated.',
      });
    }

    setIsLoading(false);
  };
  
  const calendarHeaders: {key: string, label: string}[] = [
    { key: 'date', label: 'Date' },
    { key: 'topic', label: 'Topic' },
    { key: 'focus', label: 'Focus' },
    { key: 'type', label: 'Type' },
    { key: 'status', label: 'Status' },
    { key: 'targeted_keywords', label: 'Keywords' },
    { key: 'cta', label: 'CTA' },
    { key: 'internal_link_to', label: 'Internal Link' },
    { key: 'notes', label: 'Notes' },
  ];

  const handleCopyCalendar = () => {
    if (!contentCalendar) return;
    
    const headerString = calendarHeaders.map(h => h.label).join('\t');
    const rowsString = contentCalendar.map(row => {
      return calendarHeaders.map(header => {
        // Ensure value is a string and escape any tabs or newlines within the data
        const value = row[header.key] || '';
        return value.replace(/\t/g, ' ').replace(/\n/g, ' ');
      }).join('\t');
    }).join('\n');
    
    const tsvString = `${headerString}\n${rowsString}`;

    navigator.clipboard.writeText(tsvString);
    toast({
      title: 'Copied to Clipboard',
      description: 'The content calendar has been copied in a sheet-friendly format.',
    });
  };

  const handleExportCsv = () => {
    if (!contentCalendar) return;
    // For CSV export, we can re-map the data to match the headers exactly if needed
    const dataToExport = contentCalendar.map(row => {
        const newRow: ContentCalendarEntry = {};
        calendarHeaders.forEach(header => {
            newRow[header.label] = row[header.key] || '';
        });
        return newRow;
    });

    const csv = Papa.unparse(dataToExport);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'content-calendar.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: 'Exported as CSV',
      description: 'The content calendar has been downloaded.',
    });
  };

  return (
    <div className="flex flex-col min-h-screen font-body">
      <header className="py-6 px-4 md:px-8 border-b">
        <Logo />
      </header>
      <main className="flex-grow p-4 md:p-8">
        <div className="max-w-7xl mx-auto grid gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-headline">Analyze Your Content Landscape</CardTitle>
              <CardDescription>
                Enter your website and your competitors' to discover strategic content gaps and generate a content calendar to outrank them.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="space-y-2">
                <Label htmlFor="user-url">Your Website URL</Label>
                <div className="flex items-center gap-2">
                  <div className="relative grow">
                    <Link className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="user-url"
                      placeholder="https://your-website.com"
                      value={userUrl}
                      onChange={(e) => setUserUrl(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <SitemapViewer url={userUrl} />
                </div>
              </div>

              <div className="space-y-4">
                <Label>Competitor Websites</Label>
                {competitors.map((competitor, index) => (
                  <div key={competitor.id} className="flex items-center gap-2">
                    <div className="relative grow">
                       <Link className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder={`https://competitor-${index + 1}.com`}
                        value={competitor.url}
                        onChange={(e) => handleCompetitorUrlChange(competitor.id, e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <SitemapViewer url={competitor.url} />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveCompetitor(competitor.id)}
                      disabled={competitors.length <= 1}
                       aria-label="Remove competitor"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                 <Button variant="outline" onClick={handleAddCompetitor}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Competitor
                </Button>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSubmit} disabled={isLoading} className="w-full md:w-auto bg-accent hover:bg-accent/90">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <TrendingUp className="mr-2 h-4 w-4" />}
                {isLoading ? 'Analyzing...' : 'Generate Domination Plan'}
              </Button>
            </CardFooter>
          </Card>
          
          {(isLoading || (analysisResult && contentCalendar)) && (
            <div className="mt-8">
               {isLoading ? (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Skeleton className="h-48 rounded-lg" />
                    <Skeleton className="h-48 rounded-lg" />
                    <Skeleton className="h-48 rounded-lg" />
                  </div>
                  <Skeleton className="h-96 rounded-lg" />
                </div>
              ) : (
                <Tabs defaultValue="gap">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="gap"><BarChart2 className="mr-2 h-4 w-4"/>Strategic Analysis</TabsTrigger>
                    <TabsTrigger value="calendar"><Calendar className="mr-2 h-4 w-4"/>Content Calendar</TabsTrigger>
                    <TabsTrigger value="sitemaps"><FileText className="mr-2 h-4 w-4"/>Sitemaps</TabsTrigger>
                  </TabsList>
                  <TabsContent value="gap" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Strategic Content Analysis</CardTitle>
                            <CardDescription>Opportunities identified to outperform your competitors.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-1 lg:grid-cols-3 gap-4">
                           <Card>
                               <CardHeader>
                                <div className="text-lg font-semibold flex items-center mb-2"><Target className="mr-2 h-5 w-5 text-accent"/>Strategic Themes</div>
                               </CardHeader>
                               <CardContent>
                                <ul className="space-y-4">
                                  {analysisResult?.strategicThemes?.map(theme => <li key={theme} className="bg-secondary p-3 rounded-lg text-secondary-foreground">{theme}</li>)}
                                </ul>
                               </CardContent>
                           </Card>
                            <Card>
                               <CardHeader>
                                <div className="text-lg font-semibold flex items-center mb-2"><Zap className="mr-2 h-5 w-5 text-accent"/>High-Opportunity Keywords</div>
                               </CardHeader>
                               <CardContent className="flex flex-wrap gap-2">{analysisResult?.highOpportunityKeywords?.map(keyword => <Badge key={keyword} variant="secondary">{keyword}</Badge>)}</CardContent>
                           </Card>
                            <Card>
                               <CardHeader>
                                <div className="text-lg font-semibold flex items-center mb-2"><Lightbulb className="mr-2 h-5 w-5 text-accent"/>Suggested Headlines</div>
                               </CardHeader>
                               <CardContent>
                                <ul className="space-y-3">
                                  {analysisResult?.suggestedArticleHeadlines?.map(headline => <li key={headline} className="flex items-start gap-2"><div className="w-1.5 h-1.5 bg-accent rounded-full mt-2 shrink-0"></div><span>{headline}</span></li>)}
                                </ul>
                                </CardContent>
                           </Card>
                        </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="calendar" className="mt-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle>Generated Content Calendar</CardTitle>
                                <CardDescription>A suggested schedule to address the identified content gaps.</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" onClick={handleCopyCalendar}><Clipboard className="mr-2 h-4 w-4"/>Copy</Button>
                                <Button variant="outline" size="sm" onClick={handleExportCsv}><FileDown className="mr-2 h-4 w-4"/>Export CSV</Button>
                            </div>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                             <Table>
                                <TableHeader>
                                    <TableRow>{calendarHeaders.map(h => <TableHead key={h.key}>{h.label}</TableHead>)}</TableRow>
                                </TableHeader>
                                <TableBody>
                                    {contentCalendar?.map((row, rowIndex) => (
                                        <TableRow key={rowIndex}>
                                            {calendarHeaders.map(h => <TableCell key={`${rowIndex}-${h.key}`}>{row[h.key] || '–'}</TableCell>)}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="sitemaps" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sitemaps</CardTitle>
                            <CardDescription>Fetched sitemaps from your website and the competitor websites you provided.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                              {sitemaps.map((sitemapData) => (
                                <AccordionItem value={sitemapData.url} key={sitemapData.url}>
                                  <AccordionTrigger>{sitemapData.url}</AccordionTrigger>
                                  <AccordionContent>
                                    <ParsedSitemapViewer data={sitemapData.sitemap} />
                                  </AccordionContent>
                                </AccordionItem>
                              ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              )}
            </div>
          )}
        </div>
      </main>
      <footer className="text-center py-4 text-muted-foreground text-sm border-t">
        <p>Powered by Content Compass</p>
      </footer>
    </div>
  );
}
