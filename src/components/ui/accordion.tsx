'use client';

/*
 * Accordion built on Base UI Accordion. Note the Base UI API: `value`/`defaultValue` are
 * arrays and `multiple` replaces Radix `type='single' | 'multiple'` (single items are always
 * collapsible).
 */

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { ChevronDownIcon } from 'lucide-react';

import { cn, type WithStringClassName } from '@/lib/utils';

function Accordion({ className, ...props }: WithStringClassName<AccordionPrimitive.Root.Props>) {
   return <AccordionPrimitive.Root data-slot='accordion' className={cn(className)} {...props} />;
}

function AccordionItem({ className, ...props }: WithStringClassName<AccordionPrimitive.Item.Props>) {
   return <AccordionPrimitive.Item data-slot='accordion-item' className={cn(className)} {...props} />;
}

function AccordionTrigger({
   className,
   children,
   ...props
}: WithStringClassName<AccordionPrimitive.Trigger.Props>) {
   return (
      <AccordionPrimitive.Header className='flex'>
         <AccordionPrimitive.Trigger
            data-slot='accordion-trigger'
            className={cn(
               'group relative flex flex-1 items-center justify-between font-medium transition-all hover:underline',
               className,
            )}
            {...props}
         >
            {children}
            <ChevronDownIcon
               size={18}
               className='absolute right-0 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180'
            />
         </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
   );
}

function AccordionContent({
   className,
   children,
   ...props
}: WithStringClassName<AccordionPrimitive.Panel.Props>) {
   return (
      <AccordionPrimitive.Panel
         data-slot='accordion-content'
         className='h-(--accordion-panel-height) overflow-hidden bg-[#F1F4FA] text-sm transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0'
         {...props}
      >
         <div className={cn('pt-0', className)}>{children}</div>
      </AccordionPrimitive.Panel>
   );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
