'use client';

import { useQuery } from '@tanstack/react-query';
import { useTicket } from '@/components/ticket/use-ticket';
import { ActiveBadge } from '@/components/tickets/badges';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTRPC } from '@/trpc/react';

const headClass = 'relative text-black whitespace-nowrap';
const cellClass = 'border border-border-color';

function Field({ id, label, value }: { id: string; label: string; value: string | null | undefined }) {
   return (
      <div className='w-[45%] flex flex-col gap-1'>
         <Label htmlFor={id} className='text-xs font-normal text-[#69707D]'>
            {label}
         </Label>
         <Input
            id={id}
            readOnly
            className='text-xs font-medium leading-6 text-[#343741] bg-[#fbfcfd]'
            value={value ?? ''}
            placeholder='—'
         />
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
         <div className='flex flex-col gap-3'>
            <Skeleton className='h-10 w-full' />
            <Skeleton className='h-40 w-full' />
         </div>
      );
   }
   if (error) return <p className='text-sm text-red-600'>{error.message}</p>;

   return (
      <>
         <fieldset className='@container border border-[#ecebeb] flex flex-col w-full'>
            <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between'>
               Customer Information
               <ActiveBadge active={data.isActive} />
            </h2>
            <div className='pt-5 px-5 pb-9 bg-white border-b border-border-color flex flex-col gap-4'>
               <div className='flex items-center justify-start gap-5 flex-wrap'>
                  <Field id='customerName' label='Customer Name' value={data.name} />
                  <Field
                     id='customerID'
                     label='Customer ID'
                     value={`${data.clientCode}:${data.branchCode}`}
                  />
                  <Field id='headOffice' label='Head Office' value={data.headOfficeName} />
                  <Field id='branchCode' label='Branch Code' value={data.branchCode} />
                  <Field id='branchGroup' label='Branch Group' value={data.branchGroup} />
                  <Field id='customerCategory' label='Customer Category' value={data.categoryName} />
                  <Field id='businessType' label='Business Type' value={data.businessType} />
                  <Field id='phoneNo' label='Phone No' value={data.phone} />
                  <Field id='email' label='Email' value={data.email} />
                  <Field id='contactPerson' label='Contact Person' value={data.contactPersonName} />
                  <Field id='customerAddress' label='Customer Address' value={data.address} />
                  <Field id='addressCode' label='Address Code' value={data.addressCode} />
                  <Field id='p2pAddress' label='P2P Address' value={data.p2pAddress} />
               </div>
               {data.notes ? (
                  <p className='text-xs text-[#69707D] whitespace-pre-line'>{data.notes}</p>
               ) : null}
            </div>
         </fieldset>

         <fieldset className='@container border border-[#ecebeb] flex flex-col w-full'>
            <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5'>
               Services ({data.services.length})
            </h2>
            <div className='overflow-x-auto p-5 bg-white'>
               <Table className='border-collapse'>
                  <TableHeader>
                     <TableRow className='bg-[#fafafa] border border-[#fafafa] font-medium text-sm leading-[22px]'>
                        <TableHead className={headClass}>SL #</TableHead>
                        <TableHead className={headClass}>Service</TableHead>
                        <TableHead className={headClass}>Media</TableHead>
                        <TableHead className={headClass}>BTS</TableHead>
                        <TableHead className={headClass}>IP Address</TableHead>
                        <TableHead className={headClass}>Subnet Mask</TableHead>
                        <TableHead className={headClass}>Gateway</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {data.services.length === 0 ? (
                        <TableRow>
                           <TableCell className={`${cellClass} text-center text-slate-500`} colSpan={7}>
                              No services registered for this customer.
                           </TableCell>
                        </TableRow>
                     ) : (
                        data.services.map((s, index) => (
                           <TableRow key={s.id} className='font-normal text-[13px] leading-5'>
                              <TableCell className={cellClass}>{index + 1}</TableCell>
                              <TableCell className={cellClass}>{s.serviceName}</TableCell>
                              <TableCell className={cellClass}>{s.mediaName ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{s.bts ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{s.ipAddress ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{s.subnetMask ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{s.gateway ?? '—'}</TableCell>
                           </TableRow>
                        ))
                     )}
                  </TableBody>
               </Table>
            </div>
         </fieldset>
      </>
   );
}
