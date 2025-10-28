import { Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 font-headline text-2xl font-bold text-primary", className)}>
      <Eye className="h-7 w-7" />
      <span className="mt-1">Drishti AI</span>
    </div>
  );
}
