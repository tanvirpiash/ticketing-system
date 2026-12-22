'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeftIcon, RefreshCwIcon } from 'lucide-react';
import Link from 'next/link';
import type * as React from 'react';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useUrlState } from '@/hooks/use-url-state';
import { useTRPC } from '@/trpc/react';

import { CreateTicketForm } from './CreateTicketForm';
import { CustomerInformation } from './CustomerInformation';
import { CustomerPicker } from './CustomerPicker';

/** Create-ticket page body. The customer comes from `?clientCode=..&branchCode=..`. */
export function CreateTicketView() {
   const trpc = useTRPC();
   const [searchParams, setCustomer] = useUrlState();
   const clientCode = searchParams.get('clientCode');
   const branchCode = searchParams.get('branchCode');
   const hasCustomer = !!clientCode && !!branchCode;

   const customer = useQuery({
      ...trpc.customer.byCode.queryOptions({ clientCode: clientCode ?? '', branchCode: branchCode ?? '' }),
      enabled: hasCustomer,
      retry: false,
   });
   const myTeam = useQuery(trpc.team.mine.queryOptions());

   const clearCustomer = () => setCustomer({ clientCode: null, branchCode: null });

   let content: React.ReactNode;
   if (!hasCustomer) {
      content = (
         <div className='py-6 sm:py-10'>
            <CustomerPicker onPick={(c) => setCustomer(c)} />
         </div>
      );
   } else if (customer.error) {
      content = (
         <div className='mx-auto my-8 flex max-w-xl flex-col items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-6 text-center text-sm text-destructive'>
            {customer.error.message}
            <Button variant='outline' onClick={clearCustomer}>
               Pick another customer
            </Button>
         </div>
      );
   } else {
      const ready = customer.data && !myTeam.isPending;
      content = (
         <section className='flex flex-col-reverse gap-6 lg:flex-row lg:items-start'>
            <div className='flex min-w-0 flex-1 flex-col'>
               {ready ? (
                  <CreateTicketForm
                     key={customer.data.id}
                     customer={customer.data}
                     defaultTeamId={myTeam.data?.id ?? null}
                  />
               ) : (
                  <div className='flex flex-col gap-6'>
                     <Skeleton className='h-32 w-full rounded-xl' />
                     <Skeleton className='h-64 w-full rounded-xl' />
                     <Skeleton className='h-32 w-full rounded-xl' />
                  </div>
               )}
            </div>
            <div className='w-full shrink-0 overflow-hidden rounded-xl border bg-card text-card-foreground lg:sticky lg:top-0 lg:w-80'>
               <CustomerInformation customer={customer.data} isLoading={customer.isPending} />
            </div>
         </section>
      );
   }

   return (
      <div className='flex flex-col gap-6'>
         <PageHeader
            eyebrow='New ticket'
            title='Create ticket'
            description={
               hasCustomer ? (
                  <>
                     New ticket for{' '}
                     <span className='font-mono text-xs text-foreground'>
                        {clientCode}:{branchCode}
                     </span>
                  </>
               ) : (
                  'Pick the customer this ticket is for.'
               )
            }
            actions={
               <>
                  <Button variant='ghost' nativeButton={false} render={<Link href='/tickets' />}>
                     <ArrowLeftIcon className='size-4' />
                     All Tickets
                  </Button>
                  {hasCustomer && (
                     <Button variant='outline' onClick={clearCustomer}>
                        <RefreshCwIcon className='size-4' />
                        Change customer
                     </Button>
                  )}
               </>
            }
         />
         {content}
      </div>
   );
}
