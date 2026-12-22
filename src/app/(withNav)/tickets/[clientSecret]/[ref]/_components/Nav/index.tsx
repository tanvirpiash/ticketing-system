'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTicket } from '@/components/ticket/use-ticket';
import { ticketUrl } from '@/lib/ticket-url';
import { cn } from '@/lib/utils';
import CloseTicket from './CloseTicket';
import ForwardTicket from './ForwardTicket';
import ReopenTicket from './ReopenTicket';

type Tab = 'customer' | 'notes' | 'task' | 'files';

const tabs: { tab: Tab | undefined; label: string }[] = [
   { tab: undefined, label: 'Details' },
   { tab: 'customer', label: 'Customer' },
   { tab: 'notes', label: 'Notes' },
   { tab: 'task', label: 'Tasks' },
   { tab: 'files', label: 'Files' },
];

export default function Nav() {
   const pathname = usePathname();
   const ticket = useTicket();
   const last = pathname.split('/').at(-1);
   const active = tabs.find((t) => t.tab === last)?.tab;

   return (
      <aside className='flex items-center justify-between px-5 py-2 bg-white border-b border-[#F1F5F7]'>
         <menu className='flex items-center justify-start gap-2'>
            {tabs.map(({ tab, label }) => (
               <li key={label}>
                  <Link
                     className={cn(
                        'p-2 border-2 border-transparent text-sm font-medium leading-[22px]',
                        active === tab && 'border-b-[#034ea1] text-[#034ea1]',
                     )}
                     href={ticketUrl(ticket, tab)}
                     aria-current={active === tab ? 'page' : undefined}
                  >
                     {label}
                  </Link>
               </li>
            ))}
         </menu>
         <div className='flex items-stretch justify-start gap-2'>
            {ticket.status === 'open' ? (
               <>
                  <ForwardTicket ticket={ticket} />
                  <CloseTicket ticket={ticket} />
               </>
            ) : (
               <ReopenTicket ticket={ticket} />
            )}
         </div>
      </aside>
   );
}
