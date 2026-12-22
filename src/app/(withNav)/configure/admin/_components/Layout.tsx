'use client';

import type * as React from 'react';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

import MenuItems from './MenuItems';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
   return (
      <div className='flex flex-col'>
         <div className='flex items-stretch justify-start xs:max-md:flex-col'>
            <ResizablePanelGroup orientation='horizontal'>
               <ResizablePanel defaultSize='15%' minSize='5%' maxSize='20%'>
                  <MenuItems />
               </ResizablePanel>
               <ResizableHandle withHandle className='bg-transparent' />
               <ResizablePanel defaultSize='85%'>
                  <div className='ml-3 flex min-w-0 flex-col overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm p-4'>
                     {children}
                  </div>
               </ResizablePanel>
            </ResizablePanelGroup>
         </div>
      </div>
   );
}
