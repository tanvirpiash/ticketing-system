'use client';

import { useQuery } from '@tanstack/react-query';
import { Server } from 'lucide-react';
import { EmptyState, SectionHeader } from '@/components/ticket/section';
import { useTicket } from '@/components/ticket/use-ticket';
import { ActiveBadge } from '@/components/tickets/badges';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';

function Field({
   label,
   value,
   mono,
   className,
}: {
   label: string;
   value: string | null | undefined;
   mono?: boolean;
   className?: string;
}) {
   return (
      <div className={cn('flex min-w-0 flex-col gap-1', className)}>
         <dt className='text-xs font-medium text-muted-foreground'>{label}</dt>
         <dd
            className={cn(
               'text-sm wrap-break-word',
               value ? 'text-foreground' : 'text-muted-foreground',
               mono && value && 'font-mono',
            )}
         >
            {value || '—'}
         </dd>
      </div>
   );
}

export default function CustomerInformation() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data, isPending, error } = useQuery(
      trpc.customer.byCode.queryOptions({ clientCode: ticket.clientCode, branchCode: ticket.branchCode }),
   );

   if (isPending) {
      return (
         <div className='flex flex-col gap-3 p-5'>
            <Skeleton className='h-10 w-full' />
            <Skeleton className='h-40 w-full' />
         </div>
      );
   }
   if (error) return <p className='p-5 text-sm text-destructive'>{error.message}</p>;

   return (
      <>
         <section aria-labelledby='customer-info-title'>
            <SectionHeader
               title={<span id='customer-info-title'>Customer Information</span>}
               actions={<ActiveBadge active={data.isActive} />}
            />
            <div className='flex flex-col gap-6 p-5'>
               <dl className='grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3'>
                  <Field label='Customer Name' value={data.name} />
                  <Field label='Customer ID' value={`${data.clientCode}:${data.branchCode}`} mono />
                  <Field label='Head Office' value={data.headOfficeName} />
                  <Field label='Branch Code' value={data.branchCode} mono />
                  <Field label='Branch Group' value={data.branchGroup} />
                  <Field label='Customer Category' value={data.categoryName} />
                  <Field label='Business Type' value={data.businessType} />
                  <Field label='Phone No' value={data.phone} />
                  <Field label='Email' value={data.email} />
                  <Field label='Contact Person' value={data.contactPersonName} />
                  <Field label='Customer Address' value={data.address} />
                  <Field label='Address Code' value={data.addressCode} mono />
                  <Field label='P2P Address' value={data.p2pAddress} />
               </dl>
               {data.notes ? (
                  <div className='rounded-lg bg-muted p-4'>
                     <p className='text-xs font-medium text-muted-foreground'>Notes</p>
                     <p className='mt-1 text-sm whitespace-pre-line text-foreground'>{data.notes}</p>
                  </div>
               ) : null}
            </div>
         </section>

         <section aria-labelledby='customer-services-title' className='border-t'>
            <SectionHeader
               title={<span id='customer-services-title'>Services</span>}
               description={`${data.services.length} registered`}
            />
            {data.services.length === 0 ? (
               <EmptyState
                  icon={Server}
                  title='No services'
                  hint='No services registered for this customer.'
               />
            ) : (
               <div className='overflow-x-auto'>
                  <Table>
                     <TableHeader>
                        <TableRow>
                           <TableHead className='w-12 pl-5'>SL #</TableHead>
                           <TableHead>Service</TableHead>
                           <TableHead>Media</TableHead>
                           <TableHead>BTS</TableHead>
                           <TableHead>IP Address</TableHead>
                           <TableHead>Subnet Mask</TableHead>
                           <TableHead className='pr-5'>Gateway</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {data.services.map((s, index) => (
                           <TableRow key={s.id}>
                              <TableCell className='pl-5 text-muted-foreground tabular-nums'>
                                 {index + 1}
                              </TableCell>
                              <TableCell className='font-medium'>{s.serviceName}</TableCell>
                              <TableCell>{s.mediaName ?? '—'}</TableCell>
                              <TableCell>{s.bts ?? '—'}</TableCell>
                              <TableCell className='font-mono text-xs'>{s.ipAddress ?? '—'}</TableCell>
                              <TableCell className='font-mono text-xs'>{s.subnetMask ?? '—'}</TableCell>
                              <TableCell className='pr-5 font-mono text-xs'>{s.gateway ?? '—'}</TableCell>
                           </TableRow>
                        ))}
                     </TableBody>
                  </Table>
               </div>
            )}
         </section>
      </>
   );
}
