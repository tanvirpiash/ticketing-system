import { ArrowLeft, SearchX } from 'lucide-react';
import Link from 'next/link';

export default function TicketNotFound() {
   return (
      <section className='bg-white flex flex-col items-center justify-center gap-3 py-24 text-center'>
         <SearchX className='size-10 text-slate-400' />
         <h2 className='text-lg font-semibold'>Not found</h2>
         <p className='text-sm text-[#666F82]'>
            The ticket or customer you are looking for does not exist or has been removed.
         </p>
         <Link href='/tickets' className='flex items-center gap-2 text-sm text-[#0070D6]'>
            <ArrowLeft className='size-4' /> All Tickets
         </Link>
      </section>
   );
}
