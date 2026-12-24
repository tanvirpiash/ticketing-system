'use client';

import type * as React from 'react';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

import MenuItems from './MenuItems';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
   return (
      <div className='flex flex-col'>
         <div className='flex items-stretch justify-start xs:max-md:flex-col'>
            {/* Below md the panels stack: menu as a swipeable row on top, content below, no drag handle. */}
            <ResizablePanelGroup
               orientation='horizontal'
               className='max-md:h-auto! max-md:flex-col! max-md:gap-3 max-md:overflow-visible! max-md:[&>div]:flex-none! max-md:[&>div>div]:overflow-visible!'
            >
               <ResizablePanel defaultSize='19%' minSize='14%' maxSize='28%'>
                  <MenuItems />
               </ResizablePanel>
               <ResizableHandle withHandle className='bg-transparent max-md:hidden' />
               <ResizablePanel defaultSize='81%'>
                  <div className='flex min-w-0 flex-col md:ml-3 overflow-x-auto rounded-xl border bg-card text-card-foreground'>
                     {children}
                  </div>
               </ResizablePanel>
            </ResizablePanelGroup>
         </div>
      </div>
   );
}
