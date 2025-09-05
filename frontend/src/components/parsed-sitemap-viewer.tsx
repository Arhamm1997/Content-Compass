'use client';

import type { ParsedSitemapUrl } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ParsedSitemapViewerProps {
  data: ParsedSitemapUrl[] | string;
}

export function ParsedSitemapViewer({ data }: ParsedSitemapViewerProps) {
  if (typeof data === 'string') {
    return (
      <div className="mt-4 bg-destructive/10 text-destructive rounded-md p-4">
        <p>Could not display sitemap:</p>
        <pre className="text-xs mt-2 break-words whitespace-pre-wrap"><code>{data}</code></pre>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <p className="mt-4 text-muted-foreground">No URLs found in this sitemap.</p>;
  }

  return (
    <Card className="mt-4 shadow-inner bg-background/50">
        <CardHeader>
            <CardTitle className="text-base">Sitemap Details</CardTitle>
            <CardDescription>This XML Sitemap contains {data.length} URLs.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="max-h-[60vh] overflow-auto relative">
                <Table>
                    <TableHeader className="sticky top-0 bg-card">
                        <TableRow>
                        <TableHead>URL</TableHead>
                        <TableHead className="text-center w-24">Images</TableHead>
                        <TableHead className="w-48">Last Mod.</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((url, index) => (
                        <TableRow key={index}>
                            <TableCell className="max-w-xs truncate">
                                <a href={url.loc} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                    {url.loc}
                                </a>
                            </TableCell>
                            <TableCell className="text-center font-mono">{url.imageCount}</TableCell>
                            <TableCell className="text-muted-foreground whitespace-nowrap">{url.lastmod}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
  );
}
