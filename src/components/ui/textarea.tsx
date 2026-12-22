import type * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
   return (
      <textarea
         data-slot='textarea'
         className={cn(
            'flex min-h-20 w-full resize-none rounded-md border border-slate-200 bg-[#fbfcfd] p-3 text-xs leading-5 font-normal ring-offset-white placeholder:text-xs placeholder:leading-5 placeholder:font-normal placeholder:text-slate-500 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500 aria-[invalid=true]:ring-offset-2',
            className,
         )}
         {...props}
      />
   );
}

export { Textarea };
