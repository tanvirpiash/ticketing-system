'use client';

import { parseLiteral, useUrlState } from '@/hooks/use-url-state';
import { cn } from '@/lib/utils';
import CreateTicket from './CreateTicket';
import FindTicket from './FindTicket';

const SEARCH_TYPES = ['create-ticket', 'find-ticket'] as const;

const TABS = [
   { value: 'create-ticket', label: 'Create Ticket' },
   { value: 'find-ticket', label: 'Find Ticket' },
] as const;

export default function CreateAndFindTicket() {
   const [searchParams, setParams] = useUrlState();
   const searchType = parseLiteral(SEARCH_TYPES, searchParams.get('searchType')) ?? 'create-ticket';
   const setSearchType = (value: (typeof SEARCH_TYPES)[number]) =>
      setParams({ searchType: value === 'create-ticket' ? null : value });
   return (
      <div className='z-2 w-full rounded-xl border bg-card text-card-foreground lg:col-span-2'>
         <div className='flex items-center gap-6 border-b border-border px-5' role='tablist'>
            {TABS.map((tab) => {
               const active = searchType === tab.value;
               return (
                  <button
                     key={tab.value}
                     type='button'
                     role='tab'
                     aria-selected={active}
                     className={cn(
                        '-mb-px border-b-2 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        active
                           ? 'border-primary text-foreground'
                           : 'border-transparent text-muted-foreground hover:text-foreground',
                     )}
                     onClick={() => setSearchType(tab.value)}
                  >
                     {tab.label}
                  </button>
               );
            })}
         </div>
         <div className='p-5' role='tabpanel'>
            {searchType === 'find-ticket' ? <FindTicket /> : <CreateTicket />}
         </div>
      </div>
   );
}
