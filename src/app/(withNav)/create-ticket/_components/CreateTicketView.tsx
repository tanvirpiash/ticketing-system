'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeftIcon } from 'lucide-react';
import Link from 'next/link';
import { parseAsString, useQueryStates } from 'nuqs';
import type * as React from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTRPC } from '@/trpc/react';

import { CreateTicketForm } from './CreateTicketForm';
import { CustomerInformation } from './CustomerInformation';
import { CustomerPicker } from './CustomerPicker';

/** Create-ticket page body. The customer comes from `?clientCode=..&branchCode=..`. */
export function CreateTicketView() {
   const trpc = useTRPC();
   const [{ clientCode, branchCode }, setCustomer] = useQueryStates({
      clientCode: parseAsString,
      branchCode: parseAsString,
   });
   const hasCustomer = !!clientCode && !!branchCode;

   const customer = useQuery({
      ...trpc.customer.byCode.queryOptions({ clientCode: clientCode ?? '', branchCode: branchCode ?? '' }),
      enabled: hasCustomer,
      retry: false,
   });
   const myTeam = useQuery(trpc.team.mine.queryOptions());

   const clearCustomer = () => void setCustomer({ clientCode: null, branchCode: null });

   let content: React.ReactNode;
   if (!hasCustomer) {
      content = (
         <div className='p-8'>
            <CustomerPicker onPick={(c) => void setCustomer(c)} />
         </div>
      );
   } else if (customer.error) {
      content = (
         <div className='mx-auto my-8 flex max-w-xl flex-col items-center gap-3 border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700'>
            {customer.error.message}
            <Button variant='outline' onClick={clearCustomer}>
               Pick another customer
            </Button>
         </div>
      );
   } else {
      const ready = customer.data && !myTeam.isPending;
      content = (
         <section className='flex items-stretch justify-between'>
            <div className='flex w-[78%] flex-col'>
               {ready ? (
                  <CreateTicketForm
                     key={customer.data.id}
                     customer={customer.data}
                     defaultTeamId={myTeam.data?.id ?? null}
                  />
               ) : (
                  <div className='flex flex-col gap-4 p-8'>
                     <Skeleton className='h-32 w-full' />
                     <Skeleton className='h-64 w-full' />
                     <Skeleton className='h-32 w-full' />
                  </div>
               )}
            </div>
            <div className='w-[20%] self-stretch border-l border-border-color bg-gray-50'>
               <CustomerInformation customer={customer.data} isLoading={customer.isPending} />
            </div>
         </section>
      );
   }

   return (
      <>
         <section className='sticky -top-4 z-50 mb-2 flex-1 border-b border-border-color bg-white px-4 py-2'>
            <p className='flex items-center justify-start text-xs leading-5 font-normal'>
               <Link href='/tickets' className='flex items-center gap-2 text-[#0070D6]'>
                  <ArrowLeftIcon className='size-3.5' />
                  All Tickets
               </Link>
               <span className='px-2 text-[#19E305]'>/</span>
               {hasCustomer && (
                  <span className='mr-2 text-[#19E305]'>
                     {clientCode}:{branchCode}
                  </span>
               )}
               <span className='text-[#666F82]'>(Creating...)</span>
               {hasCustomer && (
                  <button
                     type='button'
                     onClick={clearCustomer}
                     className='ml-3 text-[#0070D6] hover:underline'
                  >
                     Change customer
                  </button>
               )}
            </p>
         </section>
         {content}
      </>
   );
}
