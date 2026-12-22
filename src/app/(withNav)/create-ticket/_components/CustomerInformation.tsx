import { BriefcaseBusinessIcon, Building2Icon, MailIcon, MapPinIcon, PhoneIcon, TagIcon } from 'lucide-react';
import Link from 'next/link';
import type * as React from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { initials } from '@/lib/format';
import { customerUrl } from '@/lib/ticket-url';

import type { CustomerDetails } from './types';

const orNA = (value: string | null | undefined) => value || 'N/A';

function InfoLine({ icon, label, children }: { icon: React.ReactNode; label: string; children: string }) {
   return (
      <li className='flex items-start gap-2.5 text-sm text-foreground [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground'>
         {icon}
         <span className='sr-only'>{label}: </span>
         <span className='min-w-0 break-words'>{children}</span>
      </li>
   );
}

type CustomerInformationProps = {
   customer: CustomerDetails | undefined;
   isLoading?: boolean;
};

/** Right-hand customer summary card of the create-ticket page. */
export function CustomerInformation({ customer, isLoading }: CustomerInformationProps) {
   if (isLoading || !customer) {
      return (
         <aside className='flex w-full flex-col gap-4 p-5'>
            <div className='flex items-center gap-3'>
               <Skeleton className='size-11 shrink-0 rounded-full' />
               <div className='flex flex-1 flex-col gap-2'>
                  <Skeleton className='h-4 w-3/4' />
                  <Skeleton className='h-3 w-1/2' />
               </div>
            </div>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-2/3' />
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
      <aside className='w-full'>
         <div className='flex items-center gap-3 border-b p-5'>
            <div className='flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary'>
               {initials(customer.name)}
            </div>
            <div className='min-w-0'>
               <Link
                  href={customerUrl(customer)}
                  className='block truncate text-sm font-semibold text-foreground hover:text-primary hover:underline underline-offset-4'
                  title={customer.name}
               >
                  {customer.name}
               </Link>
               <p className='font-mono text-xs text-muted-foreground'>
                  {customer.clientCode}:{customer.branchCode}
               </p>
            </div>
         </div>
         <ul className='flex flex-col gap-2.5 border-b p-5'>
            <InfoLine icon={<TagIcon />} label='Category'>
               {orNA(customer.categoryName)}
            </InfoLine>
            <InfoLine icon={<BriefcaseBusinessIcon />} label='Business type'>
               {orNA(customer.businessType)}
            </InfoLine>
            <InfoLine icon={<Building2Icon />} label='Head office'>
               {orNA(customer.headOfficeName)}
            </InfoLine>
            <InfoLine icon={<PhoneIcon />} label='Phone'>
               {orNA(customer.phone)}
            </InfoLine>
            <InfoLine icon={<MailIcon />} label='Email'>
               {orNA(customer.email)}
            </InfoLine>
            <InfoLine icon={<MapPinIcon />} label='Address'>
               {orNA(customer.address)}
            </InfoLine>
         </ul>
         <div className='px-5 pt-4 pb-2'>
            <h2 className='text-sm font-semibold text-foreground'>Branch Info</h2>
            <dl className='divide-y'>
               {branchInfo.map(([label, value]) => (
                  <div key={label} className='flex items-start justify-between gap-4 py-2.5'>
                     <dt className='shrink-0 text-xs font-medium text-muted-foreground'>{label}</dt>
                     <dd className='min-w-0 text-right text-sm break-words text-foreground'>{orNA(value)}</dd>
                  </div>
               ))}
            </dl>
         </div>
      </aside>
   );
}
