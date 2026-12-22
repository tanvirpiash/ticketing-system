import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Card / section header bar: title (+ optional description) on the left, actions on the right. */
export function SectionHeader({
   title,
   description,
   actions,
   className,
}: {
   title: ReactNode;
   description?: ReactNode;
   actions?: ReactNode;
   className?: string;
}) {
   return (
      <div
         className={cn(
            'flex items-center justify-between gap-3 border-b border-border px-5 py-3.5',
            className,
         )}
      >
         <div className='min-w-0'>
            <h2 className='text-sm font-semibold text-foreground'>{title}</h2>
            {description ? <p className='mt-0.5 text-xs text-muted-foreground'>{description}</p> : null}
         </div>
         {actions ? <div className='flex shrink-0 items-center gap-2'>{actions}</div> : null}
      </div>
   );
}

/** Centered empty state: icon circle, title, optional hint and action. */
export function EmptyState({
   icon: Icon,
   title,
   hint,
   action,
   className,
}: {
   icon: LucideIcon;
   title: ReactNode;
   hint?: ReactNode;
   action?: ReactNode;
   className?: string;
}) {
   return (
      <div className={cn('flex flex-col items-center justify-center gap-2 py-10 text-center', className)}>
         <span className='flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'>
            <Icon className='size-5' />
         </span>
         <p className='text-sm font-medium text-foreground'>{title}</p>
         {hint ? <p className='text-sm text-muted-foreground'>{hint}</p> : null}
         {action ? <div className='mt-2'>{action}</div> : null}
      </div>
   );
}
