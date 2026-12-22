import type * as React from 'react';

import { cn } from '@/lib/utils';

type SectionProps = {
   title: React.ReactNode;
   /** Rendered on the right side of the header. */
   action?: React.ReactNode;
   bodyClassName?: string;
   children: React.ReactNode;
};

/** Bordered form section with a grey header bar (create-ticket layout). */
export function Section({ title, action, bodyClassName, children }: SectionProps) {
   return (
      <fieldset className='flex w-full flex-col border border-[#ecebeb]'>
         <h2 className='flex items-center justify-between border-b border-[#ecebeb] bg-[#f9f9f9] px-5 py-3 text-sm leading-5 font-bold'>
            {title}
            {action}
         </h2>
         <div className={cn('bg-white p-5', bodyClassName)}>{children}</div>
      </fieldset>
   );
}
