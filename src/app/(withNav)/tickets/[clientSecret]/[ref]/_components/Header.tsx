'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronLeft, ChevronRight, List } from 'lucide-react';
import Link from 'next/link';
import { useTicket } from '@/components/ticket/use-ticket';
import { StatusBadge } from '@/components/tickets/badges';
import { customerUrl, ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

const navLink =
   'font-semibold text-xs leading-[18px] text-[#1241BA] p-1 border border-[#1241BA] flex items-center justify-center bg-[#f6f7fc]';

export default function Header() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data: queue = [] } = useQuery(trpc.ticket.teamQueue.queryOptions());

   const index = queue.findIndex((t) => t.refNo === ticket.refNo);
   const prev = index > 0 ? queue[index - 1] : undefined;
   const next = index >= 0 ? queue[index + 1] : undefined;

   return (
      <div className='flex items-center justify-between px-5 py-2 border-b border-[#F1F5F7] bg-white'>
         <p className='flex items-center justify-start gap-[5px] text-xs font-normal leading-[18px] text-[#666F82]'>
            <Link href='/tickets' className='flex items-center justify-start gap-1 text-[#0070D6]'>
               <ArrowLeft className='size-3.5' /> All Tickets
            </Link>
            /
            <Link href={customerUrl(ticket)} className='text-[#0070D6]'>
               {ticket.customerName}
            </Link>
            /<span className='font-semibold text-black'>{ticket.refNo}</span>
            <StatusBadge status={ticket.status} className='ml-1' />
         </p>
         {index >= 0 ? (
            <p className='flex items-center justify-start gap-3'>
               <List size={20} color='#1241BA' />
               <span className='font-normal text-xs leading-[18px] text-[#667085]'>
                  Ticket {index + 1} of {queue.length}
               </span>
               <span className='flex items-center justify-center border-collapse'>
                  {prev ? (
                     <Link
                        href={ticketUrl(prev)}
                        className={`${navLink} rounded-tl-[4px] rounded-bl-[4px] ${next ? 'border-r-0' : 'rounded-r-[4px]'}`}
                     >
                        <ChevronLeft size={16} /> Prev
                     </Link>
                  ) : null}
                  {next ? (
                     <Link
                        href={ticketUrl(next)}
                        className={`${navLink} rounded-tr-[4px] rounded-br-[4px] ${prev ? '' : 'rounded-l-[4px]'}`}
                     >
                        Next <ChevronRight size={16} />
                     </Link>
                  ) : null}
               </span>
            </p>
         ) : null}
      </div>
   );
}
