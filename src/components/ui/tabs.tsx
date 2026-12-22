'use client';

/*
 * Tabs built on Base UI Tabs. Same shape as Radix/shadcn:
 *   <Tabs defaultValue='a'>
 *      <TabsList><TabsTrigger value='a'>A</TabsTrigger></TabsList>
 *      <TabsContent value='a'>...</TabsContent>
 *   </Tabs>
 * `onValueChange(value, eventDetails)`; the active trigger gets `data-active`.
 */

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn, type WithStringClassName } from '@/lib/utils';

function Tabs({ className, ...props }: WithStringClassName<TabsPrimitive.Root.Props>) {
   return <TabsPrimitive.Root data-slot='tabs' className={cn(className)} {...props} />;
}

function TabsList({ className, ...props }: WithStringClassName<TabsPrimitive.List.Props>) {
   return (
      <TabsPrimitive.List
         data-slot='tabs-list'
         className={cn(
            'inline-flex h-10 items-center justify-center rounded-md bg-slate-100 p-1 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
            className,
         )}
         {...props}
      />
   );
}

function TabsTrigger({ className, ...props }: WithStringClassName<TabsPrimitive.Tab.Props>) {
   return (
      <TabsPrimitive.Tab
         data-slot='tabs-trigger'
         className={cn(
            'inline-flex items-center justify-center rounded-xs px-3 py-1.5 text-sm font-medium whitespace-nowrap ring-offset-white transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-active:bg-white data-active:text-slate-950 data-active:shadow-xs data-disabled:pointer-events-none data-disabled:opacity-50 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300 dark:data-active:bg-slate-950 dark:data-active:text-slate-50',
            className,
         )}
         {...props}
      />
   );
}

function TabsContent({ className, ...props }: WithStringClassName<TabsPrimitive.Panel.Props>) {
   return (
      <TabsPrimitive.Panel
         data-slot='tabs-content'
         className={cn(
            'mt-2 ring-offset-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300',
            className,
         )}
         {...props}
      />
   );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
