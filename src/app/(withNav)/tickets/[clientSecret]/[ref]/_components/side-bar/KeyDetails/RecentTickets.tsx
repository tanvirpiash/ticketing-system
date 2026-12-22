'use client';

import { useQuery } from '@tanstack/react-query';
import { Ticket } from 'lucide-react';
import Link from 'next/link';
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
      <section className='@container bg-white border-y border-[#f0f2f5]'>
         <h2 className='flex items-center justify-between pl-3 pr-4 py-4 text-xs font-medium leading-[18px] text-[#949494]'>
            Recent Tickets
            <Link href={customerUrl(ticket)} className='font-normal text-[#0009FF]'>
               View All
            </Link>
         </h2>
         <div className='px-3 pb-5 flex flex-col gap-2 max-h-[160px] overflow-y-auto'>
            {isPending ? (
               <p className='text-xs text-[#9BA5CA]'>Loading…</p>
            ) : others.length === 0 ? (
               <p className='text-xs text-[#9BA5CA]'>No other tickets from this customer.</p>
            ) : (
               others.map((t) => (
                  <div key={t.id} className='flex flex-col gap-1'>
                     <h3 className='text-xs font-normal leading-[18px] flex items-center justify-start'>
                        <Ticket size={18} color='#7F7F80' className='mr-2 shrink-0' />
                        <Tooltip>
                           <TooltipTrigger
                              render={<Link href={ticketUrl(t)} />}
                              className='text-[#000AFFD9] w-[150px] truncate'
                           >
                              {t.refNo} · {t.description}
                           </TooltipTrigger>
                           <TooltipContent>
                              <p className='text-xs font-normal leading-[18px] max-w-xs'>{t.description}</p>
                           </TooltipContent>
                        </Tooltip>
                        <span className='ml-auto text-[#050918] font-medium whitespace-nowrap'>
                           {formatDateTime(t.createdAt)}
                        </span>
                     </h3>
                     <p className='text-xs font-normal leading-[18px] flex items-center justify-start px-[26px] gap-3'>
                        <span className='text-[#9BA5CA]'>Status:</span>
                        <StatusBadge status={t.status} className='rounded-full py-0' />
                     </p>
                  </div>
               ))
            )}
         </div>
      </section>
   );
}
