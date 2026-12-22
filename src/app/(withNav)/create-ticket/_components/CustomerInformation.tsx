import { BriefcaseBusinessIcon, Building2Icon, MailIcon, MapPinIcon, PhoneIcon, TagIcon } from 'lucide-react';
import Link from 'next/link';
import type * as React from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { initials } from '@/lib/format';
import { customerUrl } from '@/lib/ticket-url';

import type { CustomerDetails } from './types';

const orNA = (value: string | null | undefined) => value || 'N/A';

function InfoLine({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
   return (
      <p className='flex items-center justify-start gap-2 self-start px-6 text-[13px] leading-5 font-medium [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-[#636AFF]'>
         {icon}
         <span className='break-all'>{children}</span>
      </p>
   );
}

type CustomerInformationProps = {
   customer: CustomerDetails | undefined;
   isLoading?: boolean;
};

/** Right-hand customer summary of the create-ticket page. */
export function CustomerInformation({ customer, isLoading }: CustomerInformationProps) {
   if (isLoading || !customer) {
      return (
         <aside className='sticky top-8 right-0 flex w-full flex-col gap-3 bg-white p-6'>
            <Skeleton className='mx-auto size-16 rounded-full' />
            <Skeleton className='h-5 w-full' />
            <Skeleton className='h-4 w-2/3' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-full' />
         </aside>
      );
   }

   const branchInfo: [string, string | null][] = [
      ['Branch Code', customer.branchCode],
      ['Head Office', customer.headOfficeName],
      ['Branch Group', customer.branchGroup],
      ['Address Code', customer.addressCode],
      ['P2P Address', customer.p2pAddress],
      ['Contact Person', customer.contactPersonName],
   ];

   return (
      <aside className='sticky top-8 right-0 w-full bg-white'>
         <div className='border-b border-border-color py-5'>
            <div className='relative mb-2 flex w-full flex-col items-center'>
               <div className='absolute -top-1/2 h-20 w-full bg-[#A6B1C1]' />
               <div className='z-10 flex aspect-square w-16 items-center justify-center overflow-clip rounded-full border-8 border-slate-400 bg-slate-500 outline-4 outline-white'>
                  <span className='text-2xl font-extrabold text-white'>{initials(customer.name)}</span>
               </div>
            </div>
            <div className='mb-2 flex flex-col items-center gap-1 px-6'>
               <Link
                  href={customerUrl(customer)}
                  className='w-40 overflow-hidden text-center text-lg leading-5 font-semibold text-ellipsis whitespace-nowrap hover:underline'
                  title={customer.name}
               >
                  {customer.name}
               </Link>
               <p className='text-xs leading-6 font-medium text-[#9BA5CA]'>
                  ID - {customer.clientCode}:{customer.branchCode}
               </p>
            </div>
            <div className='flex flex-col gap-1'>
               <InfoLine icon={<TagIcon />}>{orNA(customer.categoryName)}</InfoLine>
               <InfoLine icon={<BriefcaseBusinessIcon />}>{orNA(customer.businessType)}</InfoLine>
               <InfoLine icon={<Building2Icon />}>{orNA(customer.headOfficeName)}</InfoLine>
               <InfoLine icon={<PhoneIcon />}>{orNA(customer.phone)}</InfoLine>
               <InfoLine icon={<MailIcon />}>{orNA(customer.email)}</InfoLine>
               <InfoLine icon={<MapPinIcon />}>{orNA(customer.address)}</InfoLine>
            </div>
         </div>
         <div className='flex flex-col gap-2 p-6'>
            <h2 className='mb-4 text-[13px] leading-[18px] font-semibold'>Branch Info</h2>
            <Table className='border-collapse p-0'>
               <TableBody>
                  {branchInfo.map(([label, value]) => (
                     <TableRow key={label} className='border-b-8 border-transparent'>
                        <TableCell className='p-0 text-xs leading-5 font-medium text-[#949494]'>
                           {label}
                        </TableCell>
                        <TableCell className='p-0 px-1'>:</TableCell>
                        <TableCell className='p-0 text-[13px] leading-5 font-medium whitespace-normal'>
                           {orNA(value)}
                        </TableCell>
                     </TableRow>
                  ))}
               </TableBody>
            </Table>
         </div>
      </aside>
   );
}
