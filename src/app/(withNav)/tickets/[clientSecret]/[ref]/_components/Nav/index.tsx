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
      <div className='flex flex-wrap items-center justify-between gap-3 px-5'>
         <nav aria-label='Ticket sections' className='no-scrollbar max-w-full overflow-x-auto'>
            <ul className='flex items-center gap-5 sm:gap-6'>
               {tabs.map(({ tab, label }) => (
                  <li key={label} className='shrink-0'>
                     <Link
                        className={cn(
                           'inline-flex h-11 items-center border-b-2 whitespace-nowrap border-transparent text-sm font-medium text-muted-foreground transition-colors hover:border-muted-foreground/40 hover:text-foreground',
                           active === tab &&
                              'border-primary text-primary hover:border-primary hover:text-primary',
                        )}
                        href={ticketUrl(ticket, tab)}
                        aria-current={active === tab ? 'page' : undefined}
                     >
                        {label}
                     </Link>
                  </li>
               ))}
            </ul>
         </nav>
         <div className='flex items-center gap-2 py-2'>
            {ticket.status === 'open' ? (
               <>
                  <ForwardTicket ticket={ticket} />
                  <CloseTicket ticket={ticket} />
               </>
            ) : (
               <ReopenTicket ticket={ticket} />
            )}
         </div>
      </div>
   );
}
