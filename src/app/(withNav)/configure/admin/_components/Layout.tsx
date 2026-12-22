'use client';

import type * as React from 'react';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

import MenuItems from './MenuItems';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
   return (
      <div className='flex flex-col'>
         <div className='flex items-stretch justify-start xs:max-md:flex-col'>
            <ResizablePanelGroup orientation='horizontal'>
               <ResizablePanel defaultSize='19%' minSize='14%' maxSize='28%'>
                  <MenuItems />
               </ResizablePanel>
               <ResizableHandle withHandle className='bg-transparent' />
               <ResizablePanel defaultSize='81%'>
                  <div className='ml-3 flex min-w-0 flex-col overflow-x-auto rounded-xl border bg-card text-card-foreground'>
                     {children}
                  </div>
               </ResizablePanel>
            </ResizablePanelGroup>
         </div>
      </div>
   );
}
