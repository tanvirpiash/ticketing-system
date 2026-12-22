import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { DashCard, DashCardHeader, Figure } from './StatCard';
import type { SeverityCounts } from './types';

const SEVERITIES = [
   { key: 'critical', label: 'Critical', dot: 'bg-destructive' },
   { key: 'moderate', label: 'Moderate', dot: 'bg-warning' },
   { key: 'mild', label: 'Mild', dot: 'bg-success' },
] as const;

type Props = {
   title: string;
   counts: SeverityCounts | null;
   /** Base URL for links; per-severity rows append `severity=…`. Omit for plain numbers. */
   href?: string;
   /** Shown instead of the numbers when `counts` is null. */
   emptyNote?: string;
   icon?: LucideIcon;
};

function withSeverity(href: string, severity: string) {
   return `${href}${href.includes('?') ? '&' : '?'}severity=${severity}`;
}

export function SeverityCountCard({ title, counts, href, emptyNote, icon }: Props) {
   if (!counts) {
      return (
         <DashCard>
            <DashCardHeader label={title} icon={icon} />
            <p className='mt-4 text-sm text-muted-foreground'>{emptyNote}</p>
         </DashCard>
      );
   }

   const total = (
      <>
         <Figure>{counts.total}</Figure>
         <span className='text-sm text-muted-foreground'>tickets</span>
      </>
   );

   return (
      <DashCard>
         <DashCardHeader label={title} icon={icon} />
         {href ? (
            <Link
               href={href}
               className='mt-4 flex items-baseline gap-1.5 transition-opacity hover:opacity-80'
            >
               {total}
            </Link>
         ) : (
            <p className='mt-4 flex items-baseline gap-1.5'>{total}</p>
         )}
         <ul className='mt-4'>
            {SEVERITIES.map((s) => {
               const row = (
                  <>
                     <span className='flex items-center gap-2 text-sm text-foreground'>
                        <span aria-hidden className={cn('size-2 rounded-full', s.dot)} />
                        {s.label}
                     </span>
                     <span className='font-mono text-sm font-semibold tabular-nums'>{counts[s.key]}</span>
                  </>
               );
               return (
                  <li key={s.key} className='border-b border-dashed last:border-0'>
                     {href ? (
                        <Link
                           href={withSeverity(href, s.key)}
                           className='-mx-2 flex items-center justify-between rounded-md px-2 py-1.5 transition-colors hover:bg-muted'
                        >
                           {row}
                        </Link>
                     ) : (
                        <div className='flex items-center justify-between py-1.5'>{row}</div>
                     )}
                  </li>
               );
            })}
         </ul>
      </DashCard>
   );
}
