'use client';

import { Progress as ProgressPrimitive } from '@base-ui/react/progress';

import { cn, type WithStringClassName } from '@/lib/utils';

type ProgressProps = Omit<WithStringClassName<ProgressPrimitive.Root.Props>, 'value'> & {
   /** 0-100 (or `min`..`max`). `null` renders an indeterminate bar. @default 0 */
   value?: number | null | undefined;
};

function Progress({ className, value = 0, children, ...props }: ProgressProps) {
   return (
      <ProgressPrimitive.Root data-slot='progress' value={value} {...props}>
         {children}
         <ProgressPrimitive.Track
            className={cn('relative h-4 w-full overflow-hidden rounded-full bg-muted', className)}
         >
            <ProgressPrimitive.Indicator className='h-full bg-primary transition-all' />
         </ProgressPrimitive.Track>
      </ProgressPrimitive.Root>
   );
}

export { Progress, type ProgressProps };
