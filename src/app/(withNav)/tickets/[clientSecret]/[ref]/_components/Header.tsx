'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTicket } from '@/components/ticket/use-ticket';
import { StatusBadge } from '@/components/tickets/badges';
import { Button } from '@/components/ui/button';
import { customerUrl, ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

const crumbLink = 'text-muted-foreground transition-colors hover:text-foreground';

export default function Header() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data: queue = [] } = useQuery(trpc.ticket.teamQueue.queryOptions());

   const index = queue.findIndex((t) => t.refNo === ticket.refNo);
   const prev = index > 0 ? queue[index - 1] : undefined;
   const next = index >= 0 ? queue[index + 1] : undefined;

   return (
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3'>
         <nav aria-label='Breadcrumb' className='min-w-0'>
            <ol className='flex min-w-0 items-center gap-2 text-sm'>
               <li>
                  <Link href='/tickets' className={`flex items-center gap-1.5 ${crumbLink}`}>
                     <ArrowLeft className='size-4' /> All Tickets
                  </Link>
               </li>
               <li aria-hidden className='text-muted-foreground/50'>
                  /
               </li>
               <li className='min-w-0'>
                  <Link href={customerUrl(ticket)} className={`block truncate ${crumbLink}`}>
                     {ticket.customerName}
                  </Link>
               </li>
               <li aria-hidden className='text-muted-foreground/50'>
                  /
               </li>
               <li className='flex items-center gap-2'>
                  <span aria-current='page' className='font-mono text-sm font-medium text-foreground'>
                     {ticket.refNo}
                  </span>
                  <StatusBadge status={ticket.status} />
               </li>
            </ol>
         </nav>
         {index >= 0 ? (
            <div className='flex items-center gap-3'>
               <span className='text-xs text-muted-foreground tabular-nums'>
                  Ticket {index + 1} of {queue.length}
               </span>
               <div className='flex items-center gap-1'>
                  {prev ? (
                     <Button
                        variant='outline'
                        size='sm'
                        render={<Link href={ticketUrl(prev)} />}
                        nativeButton={false}
                     >
                        <ChevronLeft className='size-4' /> Prev
                     </Button>
                  ) : null}
                  {next ? (
                     <Button
                        variant='outline'
                        size='sm'
                        render={<Link href={ticketUrl(next)} />}
                        nativeButton={false}
                     >
                        Next <ChevronRight className='size-4' />
                     </Button>
                  ) : null}
               </div>
            </div>
         ) : null}
      </div>
   );
}
