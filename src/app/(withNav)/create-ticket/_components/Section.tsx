import type * as React from 'react';

import { cn } from '@/lib/utils';

type SectionProps = {
   title: React.ReactNode;
   /** Rendered on the right side of the header. */
   action?: React.ReactNode;
   bodyClassName?: string;
   children: React.ReactNode;
};

/** Form section card with a header bar (create-ticket layout). */
export function Section({ title, action, bodyClassName, children }: SectionProps) {
   return (
      <fieldset className='flex w-full min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground'>
         <div className='flex items-center justify-between gap-3 border-b px-5 py-3.5'>
            <h2 className='text-sm font-semibold text-foreground'>{title}</h2>
            {action}
         </div>
         <div className={cn('p-5', bodyClassName)}>{children}</div>
      </fieldset>
   );
}
