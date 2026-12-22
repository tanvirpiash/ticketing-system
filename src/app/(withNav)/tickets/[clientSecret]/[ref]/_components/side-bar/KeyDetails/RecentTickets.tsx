'use client';

import { useQuery } from '@tanstack/react-query';
import { Ticket } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/ticket/section';
import { useTicket } from '@/components/ticket/use-ticket';
import { StatusBadge } from '@/components/tickets/badges';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatDateTime } from '@/lib/format';
import { customerUrl, ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

/** Other recent tickets of the same customer. */
export default function RecentTickets() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data, isPending } = useQuery(
      trpc.ticket.byCustomer.queryOptions({ customerId: ticket.customerId, limit: 6 }),
   );
   const others = (data ?? []).filter((t) => t.id !== ticket.id).slice(0, 5);

   return (
      <section aria-labelledby='recent-tickets-title'>
         <SectionHeader
            title={<span id='recent-tickets-title'>Recent Tickets</span>}
            actions={
               <Link
                  href={customerUrl(ticket)}
                  className='text-xs text-primary underline-offset-4 hover:text-primary/80 hover:underline'
               >
                  View All
               </Link>
            }
         />
         <ul className='flex max-h-52 flex-col gap-3 overflow-y-auto px-5 py-4'>
            {isPending ? (
               <li className='text-sm text-muted-foreground'>Loading…</li>
            ) : others.length === 0 ? (
               <li className='text-sm text-muted-foreground'>No other tickets from this customer.</li>
            ) : (
               others.map((t) => (
                  <li key={t.id} className='flex items-start gap-2.5'>
                     <Ticket className='mt-0.5 size-4 shrink-0 text-muted-foreground' aria-hidden />
                     <div className='flex min-w-0 flex-1 flex-col gap-1'>
                        <div className='flex items-center justify-between gap-2'>
                           <Tooltip>
                              <TooltipTrigger
                                 render={<Link href={ticketUrl(t)} />}
                                 className='min-w-0 truncate text-sm text-foreground hover:text-primary'
                              >
                                 <span className='font-mono text-xs font-medium'>{t.refNo}</span> ·{' '}
                                 {t.description}
                              </TooltipTrigger>
                              <TooltipContent>
                                 <p className='max-w-xs text-xs'>{t.description}</p>
                              </TooltipContent>
                           </Tooltip>
                           <StatusBadge status={t.status} className='shrink-0' />
                        </div>
                        <p className='text-xs text-muted-foreground'>{formatDateTime(t.createdAt)}</p>
                     </div>
                  </li>
               ))
            )}
         </ul>
      </section>
   );
}
