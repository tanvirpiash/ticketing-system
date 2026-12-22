import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type SeverityLevel = 'critical' | 'moderate' | 'mild';

const severityClass: Record<SeverityLevel, string> = {
   critical: 'border-transparent bg-red-100 text-red-700',
   moderate: 'border-transparent bg-amber-100 text-amber-700',
   mild: 'border-transparent bg-emerald-100 text-emerald-700',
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
   if (!level) return <span className='text-slate-400'>—</span>;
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
               ? 'border-transparent bg-blue-100 text-blue-700'
               : 'border-transparent bg-slate-200 text-slate-700',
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
               ? 'border-transparent bg-emerald-100 text-emerald-700'
               : 'border-transparent bg-slate-200 text-slate-600'
         }
      >
         {active ? 'Active' : 'Inactive'}
      </Badge>
   );
}
