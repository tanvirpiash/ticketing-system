'use client';

import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import CreateTicket from './CreateTicket';
import FindTicket from './FindTicket';

const SEARCH_TYPES = ['create-ticket', 'find-ticket'] as const;

const TABS = [
   { value: 'create-ticket', label: 'Create Ticket' },
   { value: 'find-ticket', label: 'Find Ticket' },
] as const;

export default function CreateAndFindTicket() {
   const [searchType, setSearchType] = useQueryState(
      'searchType',
      parseAsStringLiteral(SEARCH_TYPES).withDefault('create-ticket'),
   );
   return (
      <div className='z-[2] w-full rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2'>
         <div className='flex items-center gap-6 px-5 py-3' role='tablist'>
            {TABS.map((tab) => (
               <Button
                  key={tab.value}
                  variant='ghost'
                  role='tab'
                  aria-selected={searchType === tab.value}
                  className={cn(
                     'h-auto rounded-none border-b-2 p-0 py-2 text-sm font-semibold',
                     searchType === tab.value
                        ? 'border-blue-600 text-blue-600 hover:text-blue-600'
                        : 'border-transparent text-slate-500',
                  )}
                  onClick={() => void setSearchType(tab.value)}
               >
                  {tab.label}
               </Button>
            ))}
         </div>
         <div className='pt-4 pr-10 pb-10 pl-5' role='tabpanel'>
            {searchType === 'find-ticket' ? <FindTicket /> : <CreateTicket />}
         </div>
      </div>
   );
}
