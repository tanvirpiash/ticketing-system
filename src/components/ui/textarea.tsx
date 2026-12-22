import type * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
   return (
      <textarea
         data-slot='textarea'
         className={cn(
            'flex min-h-20 resize-none px-3 py-2 leading-relaxed w-full min-w-0 rounded-lg border border-input bg-card text-sm text-foreground shadow-xs transition-[color,box-shadow] placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-3 aria-[invalid=true]:ring-destructive/20',
            className,
         )}
         {...props}
      />
   );
}

export { Textarea };
