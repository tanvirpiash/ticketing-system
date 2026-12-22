'use client';

import { useQuery } from '@tanstack/react-query';
import { Ticket } from 'lucide-react';
import Link from 'next/link';
import { EmptyState, SectionHeader } from '@/components/ticket/section';
import { SeverityBadge, StatusBadge } from '@/components/tickets/badges';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

const COLS = 10;

export default function RecentTicketsOfCustomer({ customerId }: { customerId: number }) {
   const trpc = useTRPC();
   const { data, isPending, error } = useQuery(
      trpc.ticket.byCustomer.queryOptions({ customerId, limit: 100 }),
   );

   return (
      <section
         aria-labelledby='customer-tickets-title'
         className='overflow-hidden rounded-xl border bg-card text-card-foreground'
      >
         <SectionHeader
            title={<span id='customer-tickets-title'>Tickets{data ? ` (${data.length})` : ''}</span>}
            description='All tickets raised for this customer.'
         />
         {!isPending && !error && data.length === 0 ? (
            <EmptyState icon={Ticket} title='No tickets yet' hint='This customer has no tickets yet.' />
         ) : (
            <div className='overflow-x-auto'>
               <Table>
                  <TableHeader>
                     <TableRow>
                        <TableHead className='w-12 pl-5'>SL #</TableHead>
                        <TableHead>Ref No.</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Received By</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className='pr-5'>Closed</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {isPending ? (
                        <TableRow>
                           <TableCell className='px-5' colSpan={COLS}>
                              <Skeleton className='h-6 w-full' />
                           </TableCell>
                        </TableRow>
                     ) : error ? (
                        <TableRow>
                           <TableCell className='px-5 text-destructive' colSpan={COLS}>
                              {error.message}
                           </TableCell>
                        </TableRow>
                     ) : (
                        data.map((t, index) => (
                           <TableRow key={t.id}>
                              <TableCell className='pl-5 text-muted-foreground tabular-nums'>
                                 {index + 1}
                              </TableCell>
                              <TableCell className='whitespace-nowrap'>
                                 <Link
                                    href={ticketUrl(t)}
                                    className='font-mono text-xs font-medium text-primary underline-offset-4 hover:text-primary/80 hover:underline'
                                 >
                                    {t.refNo}
                                 </Link>
                              </TableCell>
                              <TableCell className='max-w-80'>
                                 <Link
                                    href={ticketUrl(t)}
                                    className='line-clamp-2 text-foreground hover:underline'
                                    title={t.description}
                                 >
                                    {t.description}
                                 </Link>
                              </TableCell>
                              <TableCell>
                                 <StatusBadge status={t.status} />
                              </TableCell>
                              <TableCell>
                                 <SeverityBadge level={t.severityLevel} name={t.severityName} />
                              </TableCell>
                              <TableCell>{t.categoryName ?? '—'}</TableCell>
                              <TableCell>{t.teamName ?? '—'}</TableCell>
                              <TableCell className='whitespace-nowrap'>{t.createdByName ?? '—'}</TableCell>
                              <TableCell className='whitespace-nowrap text-muted-foreground'>
                                 {formatDateTime(t.createdAt)}
                              </TableCell>
                              <TableCell className='pr-5 whitespace-nowrap text-muted-foreground'>
                                 {formatDateTime(t.closedAt)}
                              </TableCell>
                           </TableRow>
                        ))
                     )}
                  </TableBody>
               </Table>
            </div>
         )}
      </section>
   );
}
