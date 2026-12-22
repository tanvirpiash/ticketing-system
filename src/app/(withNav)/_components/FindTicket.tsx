'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { customerUrl, ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';
import { CustomerSearch } from './CustomerSearch';

export default function FindTicket() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const router = useRouter();
   const [refNo, setRefNo] = useState('');
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);

   async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const ref = refNo.trim().toUpperCase();
      if (!ref) {
         setError('Enter a ticket reference');
         return;
      }
      setError(null);
      setLoading(true);
      try {
         const ticket = await qc.fetchQuery(trpc.ticket.byRef.queryOptions({ refNo: ref }));
         router.push(ticketUrl(ticket));
      } catch (err) {
         const message = err instanceof Error ? err.message : 'Ticket not found';
         setError(message);
         toast.error(`${ref}: ${message}`);
         setLoading(false);
      }
   }

   return (
      <div className='flex flex-col gap-5'>
         <form onSubmit={(e) => void handleSubmit(e)} className='flex flex-col gap-1.5' noValidate>
            <label htmlFor='find-ticket-ref' className='text-sm font-medium text-foreground'>
               Ticket reference
            </label>
            <div className='flex gap-2'>
               <Input
                  id='find-ticket-ref'
                  value={refNo}
                  onChange={(e) => setRefNo(e.target.value)}
                  placeholder='e.g. TKT-001000'
                  aria-invalid={error ? true : undefined}
                  autoComplete='off'
                  className='font-mono uppercase placeholder:font-sans placeholder:normal-case'
               />
               <Button type='submit' disabled={loading}>
                  {loading ? <Loader2 className='size-4 animate-spin' /> : <ArrowRight className='size-4' />}
                  Open
               </Button>
            </div>
            {error && <p className='text-xs font-medium text-destructive'>{error}</p>}
         </form>
         <div className='flex items-center gap-3 text-xs text-muted-foreground'>
            <span className='h-px flex-1 bg-border' />
            or
            <span className='h-px flex-1 bg-border' />
         </div>
         <div className='flex flex-col gap-1.5'>
            <span className='text-sm font-medium text-foreground'>View a customer&apos;s tickets</span>
            <CustomerSearch ariaLabel='Find customer tickets' onSelect={(c) => router.push(customerUrl(c))} />
         </div>
      </div>
   );
}
