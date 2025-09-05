'use client';

import { useState } from 'react';
import { fetchSitemap } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ExternalLink, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SitemapViewerProps {
  url: string;
}

export function SitemapViewer({ url }: SitemapViewerProps) {
  const [sitemap, setSitemap] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFetchSitemap = async () => {
    if (!url) {
      toast({
        title: 'Invalid URL',
        description: 'Please enter a valid competitor URL.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    setSitemap(null);
    const result = await fetchSitemap(url);
    if (result.error) {
      setSitemap(`Error fetching sitemap: ${result.error}`);
      toast({
        title: 'Failed to Fetch Sitemap',
        description: result.error,
        variant: 'destructive',
      });
    } else if (result.sitemap) {
      setSitemap(result.sitemap);
    } else {
        const errorMessage = 'Sitemap not found or failed to fetch.';
        setSitemap(errorMessage);
        toast({
            title: 'Sitemap Not Found',
            description: errorMessage,
            variant: 'destructive',
        });
    }
    setIsLoading(false);
  };

  return (
    <Dialog onOpenChange={(open) => !open && setSitemap(null)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" aria-label="View sitemap" onClick={handleFetchSitemap}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Sitemap Viewer</DialogTitle>
          <DialogDescription>
            Sitemap for {url || 'this competitor'}. We'll first try /sitemap.xml, then look for a sitemap link in /robots.txt.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 bg-secondary rounded-md p-4 max-h-[50vh] overflow-auto">
          {isLoading && <div className="flex justify-center items-center"><Loader2 className="mr-2 h-8 w-8 animate-spin" /> Fetching sitemap...</div>}
          {sitemap && (
            <pre className="text-xs text-secondary-foreground">
              <code>{sitemap}</code>
            </pre>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
