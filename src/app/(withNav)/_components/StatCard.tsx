import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Flat paper card used by every dashboard widget (field-journal style: border, no shadow). */
export function DashCard({ className, children }: { className?: string; children: React.ReactNode }) {
   return (
      <section className={cn('relative overflow-hidden rounded-xl border bg-card p-6', className)}>
         {children}
         <span aria-hidden className='absolute inset-x-6 bottom-0 h-0.5 rounded-full bg-brand-accent/60' />
      </section>
   );
}

/** Eyebrow label on the left, icon chip on the right. */
export function DashCardHeader({ label, icon: Icon }: { label: string; icon?: LucideIcon }) {
   return (
      <div className='flex items-start justify-between gap-3'>
         <p className='eyebrow'>{label}</p>
         {Icon && (
            <span className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground'>
               <Icon className='size-4' />
            </span>
         )}
      </div>
   );
}

/** Big serif figure. */
export function Figure({ children, className }: { children: React.ReactNode; className?: string }) {
   return (
      <span
         className={cn(
            'font-display text-5xl leading-none font-medium tracking-tight text-foreground tabular-nums',
            className,
         )}
      >
         {children}
      </span>
   );
}

export function StatCard({
   title,
   value,
   note,
   icon,
}: {
   title: string;
   value: React.ReactNode;
   note?: React.ReactNode;
   icon?: LucideIcon;
}) {
   return (
      <DashCard>
         <DashCardHeader label={title} icon={icon} />
         <p className='mt-4 flex items-baseline gap-1.5'>{value}</p>
         {note && <p className='mt-2 text-sm text-muted-foreground'>{note}</p>}
      </DashCard>
   );
}

/** Splits "1.5 days" into a big figure + small unit. */
export function DurationValue({ text }: { text: string }) {
   const [num, ...unit] = text.split(' ');
   return (
      <>
         <Figure>{num}</Figure>
         {unit.length > 0 && <span className='text-sm text-muted-foreground'>{unit.join(' ')}</span>}
      </>
   );
}
