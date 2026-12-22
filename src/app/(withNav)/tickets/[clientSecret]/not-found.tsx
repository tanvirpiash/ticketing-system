import { ArrowLeft, SearchX } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function TicketNotFound() {
   return (
      <section className='flex flex-col items-center justify-center gap-2 rounded-xl border bg-card px-6 py-24 text-center text-card-foreground'>
         <span className='flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'>
            <SearchX className='size-5' aria-hidden />
         </span>
         <h2 className='text-sm font-medium text-foreground'>Not found</h2>
         <p className='max-w-sm text-sm text-muted-foreground'>
            The ticket or customer you are looking for does not exist or has been removed.
         </p>
         <Button variant='outline' className='mt-2' render={<Link href='/tickets' />} nativeButton={false}>
            <ArrowLeft className='size-4' /> All Tickets
         </Button>
      </section>
   );
}
