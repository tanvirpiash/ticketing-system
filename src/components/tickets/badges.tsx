import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type SeverityLevel = 'critical' | 'moderate' | 'mild';

const severityClass: Record<SeverityLevel, string> = {
   critical: 'border-transparent bg-destructive/15 text-destructive',
   moderate: 'border-transparent bg-warning/15 text-warning',
   mild: 'border-transparent bg-success/15 text-success',
};

export function SeverityBadge({
   level,
   name,
   className,
}: {
   level: SeverityLevel | null | undefined;
   name?: string | null;
   className?: string;
}) {
   if (!level) return <span className='text-muted-foreground'>—</span>;
   return (
      <Badge variant='outline' className={cn(severityClass[level], 'capitalize', className)}>
         {name ?? level}
      </Badge>
   );
}

export function StatusBadge({ status, className }: { status: 'open' | 'closed'; className?: string }) {
   return (
      <Badge
         variant='outline'
         className={cn(
            status === 'open'
               ? 'border-transparent bg-accent text-accent-foreground'
               : 'border-transparent bg-muted text-foreground',
            'capitalize',
            className,
         )}
      >
         {status}
      </Badge>
   );
}

export function ActiveBadge({ active }: { active: boolean }) {
   return (
      <Badge
         variant='outline'
         className={
            active
               ? 'border-transparent bg-success/15 text-success'
               : 'border-transparent bg-muted text-muted-foreground'
         }
      >
         {active ? 'Active' : 'Inactive'}
      </Badge>
   );
}
