'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { SeverityBadge, StatusBadge } from '@/components/tickets/badges';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { ticketUrl } from '@/lib/ticket-url';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';

const headClass = 'relative text-black whitespace-nowrap';
const cellClass = 'border border-border-color';
const COLS = 10;

export default function RecentTicketsOfCustomer({ customerId }: { customerId: number }) {
   const trpc = useTRPC();
   const { data, isPending, error } = useQuery(
      trpc.ticket.byCustomer.queryOptions({ customerId, limit: 100 }),
   );

   return (
      <div className='overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
         <h2 className='pb-3 text-sm font-bold'>Tickets{data ? ` (${data.length})` : ''}</h2>
         <Table className='border-collapse'>
            <TableHeader>
               <TableRow className='bg-slate-50 border border-slate-50 font-medium text-sm leading-[22px]'>
                  <TableHead className={headClass}>SL #</TableHead>
                  <TableHead className={headClass}>Ref No.</TableHead>
                  <TableHead className={headClass}>Description</TableHead>
                  <TableHead className={headClass}>Status</TableHead>
                  <TableHead className={headClass}>Severity</TableHead>
                  <TableHead className={headClass}>Category</TableHead>
                  <TableHead className={headClass}>Team</TableHead>
                  <TableHead className={headClass}>Received By</TableHead>
                  <TableHead className={headClass}>Created</TableHead>
                  <TableHead className={headClass}>Closed</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {isPending ? (
                  <TableRow>
                     <TableCell className={cellClass} colSpan={COLS}>
                        <Skeleton className='h-6 w-full' />
                     </TableCell>
                  </TableRow>
               ) : error ? (
                  <TableRow>
                     <TableCell className={`${cellClass} text-red-600`} colSpan={COLS}>
                        {error.message}
                     </TableCell>
                  </TableRow>
               ) : data.length === 0 ? (
                  <TableRow>
                     <TableCell className={`${cellClass} text-center text-slate-500`} colSpan={COLS}>
                        This customer has no tickets yet.
                     </TableCell>
                  </TableRow>
               ) : (
                  data.map((t, index) => (
                     <TableRow key={t.id} className='font-normal text-[13px] leading-5'>
                        <TableCell className={cellClass}>{index + 1}</TableCell>
                        <TableCell className={cn(cellClass, 'whitespace-nowrap')}>
                           <Link href={ticketUrl(t)} className='font-medium text-blue-600 hover:underline'>
                              {t.refNo}
                           </Link>
                        </TableCell>
                        <TableCell className={cn(cellClass, 'max-w-80')}>
                           <Link
                              href={ticketUrl(t)}
                              className='line-clamp-2 hover:underline'
                              title={t.description}
                           >
                              {t.description}
                           </Link>
                        </TableCell>
                        <TableCell className={cellClass}>
                           <StatusBadge status={t.status} />
                        </TableCell>
                        <TableCell className={cellClass}>
                           <SeverityBadge level={t.severityLevel} name={t.severityName} />
                        </TableCell>
                        <TableCell className={cellClass}>{t.categoryName ?? '—'}</TableCell>
                        <TableCell className={cellClass}>{t.teamName ?? '—'}</TableCell>
                        <TableCell className={cellClass}>{t.createdByName ?? '—'}</TableCell>
                        <TableCell className={cn(cellClass, 'whitespace-nowrap')}>
                           {formatDateTime(t.createdAt)}
                        </TableCell>
                        <TableCell className={cn(cellClass, 'whitespace-nowrap')}>
                           {formatDateTime(t.closedAt)}
                        </TableCell>
                     </TableRow>
                  ))
               )}
            </TableBody>
         </Table>
      </div>
   );
}
