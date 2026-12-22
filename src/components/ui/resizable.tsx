'use client';

/*
 * react-resizable-panels v4: `PanelGroup` -> `Group`, `PanelResizeHandle` -> `Separator`,
 * `direction` -> `orientation`. Wrapper names are unchanged.
 */

import { GripVerticalIcon } from 'lucide-react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import type * as React from 'react';

import { cn } from '@/lib/utils';

function ResizablePanelGroup({ className, ...props }: React.ComponentProps<typeof Group>) {
   return (
      <Group data-slot='resizable-panel-group' className={cn('flex h-full w-full', className)} {...props} />
   );
}

function ResizablePanel({ ...props }: React.ComponentProps<typeof Panel>) {
   return <Panel data-slot='resizable-panel' {...props} />;
}

type ResizableHandleProps = React.ComponentProps<typeof Separator> & {
   withHandle?: boolean | undefined;
};

/**
 * In a horizontal group the separator has `aria-orientation="vertical"` and vice versa;
 * styles key off that attribute.
 */
function ResizableHandle({ withHandle, className, ...props }: ResizableHandleProps) {
   return (
      <Separator
         data-slot='resizable-handle'
         className={cn(
            'relative flex w-px items-center justify-center bg-slate-200 after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950 focus-visible:ring-offset-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 dark:bg-slate-800 dark:focus-visible:ring-slate-300 [&[aria-orientation=horizontal]>div]:rotate-90',
            className,
         )}
         {...props}
      >
         {withHandle && (
            <div className='z-10 flex h-4 w-3 items-center justify-center rounded-xs border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800'>
               <GripVerticalIcon className='h-2.5 w-2.5' />
            </div>
         )}
      </Separator>
   );
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
