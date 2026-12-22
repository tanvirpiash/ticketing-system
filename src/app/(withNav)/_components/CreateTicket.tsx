'use client';

import { useRouter } from 'next/navigation';
import { CustomerSearch } from './CustomerSearch';

export default function CreateTicket() {
   const router = useRouter();
   return (
      <div className='@container flex flex-col gap-2'>
         <CustomerSearch
            onSelect={(c) => {
               const params = new URLSearchParams({ clientCode: c.clientCode, branchCode: c.branchCode });
               router.push(`/create-ticket?${params.toString()}`);
            }}
         />
         <p className='text-xs text-slate-500'>Pick a customer to open a new ticket for them.</p>
      </div>
   );
}
