import { Compass } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center justify-center gap-3 text-primary">
      <Compass className="h-8 w-8 text-accent" />
      <span className="text-2xl font-bold font-headline">Content Compass</span>
    </div>
  );
}
