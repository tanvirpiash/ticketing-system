'use client';

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';

import { cn, type WithStringClassName } from '@/lib/utils';

type CheckboxProps = WithStringClassName<CheckboxPrimitive.Root.Props>;

/**
 * Base UI Checkbox. Props: `checked`, `defaultChecked`,
 * `onCheckedChange(checked: boolean, eventDetails)`, `indeterminate`, `disabled`, `name`.
 * Unlike Radix, `checked` is boolean only: pass `indeterminate` separately instead of
 * `checked='indeterminate'`. Renders a `<span role="checkbox">` plus a hidden input.
 */
function Checkbox({ className, ...props }: CheckboxProps) {
   return (
      <CheckboxPrimitive.Root
         data-slot='checkbox'
         className={cn(
            'peer flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border border-slate-900 ring-offset-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 data-checked:bg-slate-900 data-checked:text-slate-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-indeterminate:bg-slate-900 data-indeterminate:text-slate-50 aria-[invalid=true]:border-red-500 dark:border-slate-50 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300 dark:data-checked:bg-slate-50 dark:data-checked:text-slate-900 dark:data-indeterminate:bg-slate-50 dark:data-indeterminate:text-slate-900',
            className,
         )}
         {...props}
      >
         <CheckboxPrimitive.Indicator
            data-slot='checkbox-indicator'
            className='flex items-center justify-center text-current'
            render={(indicatorProps, state) => (
               <span {...indicatorProps}>
                  {state.indeterminate ? (
                     <MinusIcon className='h-3.5 w-3.5' />
                  ) : (
                     <CheckIcon className='h-3.5 w-3.5' />
                  )}
               </span>
            )}
         />
      </CheckboxPrimitive.Root>
   );
}

export { Checkbox, type CheckboxProps };
