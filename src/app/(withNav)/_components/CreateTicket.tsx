'use client';

import { useRouter } from 'next/navigation';
import { CustomerSearch } from './CustomerSearch';

export default function CreateTicket() {
   const router = useRouter();
   return (
      <div className='@container flex flex-col gap-1.5'>
         <span className='text-sm font-medium text-foreground'>Customer</span>
         <CustomerSearch
            onSelect={(c) => {
               const params = new URLSearchParams({ clientCode: c.clientCode, branchCode: c.branchCode });
               router.push(`/create-ticket?${params.toString()}`);
            }}
         />
         <p className='text-xs text-muted-foreground'>Pick a customer to open a new ticket for them.</p>
      </div>
   );
}
