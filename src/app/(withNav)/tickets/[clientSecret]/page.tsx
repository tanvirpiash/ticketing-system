import { TRPCError } from '@trpc/server';
import { ArrowLeft, Briefcase, Mail, MapPin, Phone, Plus, User } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActiveBadge } from '@/components/tickets/badges';
import { Button } from '@/components/ui/button';
import { parseClientSecret } from '@/lib/ticket-url';
import { caller } from '@/trpc/server';
import RecentTicketsOfCustomer from './_component/RecentTicketsOfCustomer';

async function loadCustomer(clientCode: string, branchCode: string) {
   if (!clientCode || !branchCode) return null;
   try {
      return await caller.customer.byCode({ clientCode, branchCode });
   } catch (err) {
      if (err instanceof TRPCError && err.code === 'NOT_FOUND') return null;
      throw err;
   }
}

export default async function ClientSecretPage({ params }: PageProps<'/tickets/[clientSecret]'>) {
   const { clientSecret } = await params;
   const { clientCode, branchCode } = parseClientSecret(clientSecret);
   const customer = await loadCustomer(clientCode, branchCode);
   if (!customer) notFound();

   const createHref = `/create-ticket?${new URLSearchParams({ clientCode, branchCode }).toString()}`;
   const facts = [
      { icon: Phone, value: customer.phone },
      { icon: Mail, value: customer.email },
      { icon: MapPin, value: customer.address },
      { icon: Briefcase, value: [customer.categoryName, customer.businessType].filter(Boolean).join(' · ') },
      { icon: User, value: customer.contactPersonName },
   ].filter((f) => f.value);

   return (
      <>
         <section className='sticky top-0 z-50 mb-4 flex-1 rounded-xl border border-slate-200 bg-white shadow-sm px-4 py-2.5'>
            <p className='flex items-center justify-start text-xs leading-5 font-normal'>
               <Link href='/tickets' className='flex items-center gap-2 text-blue-600'>
                  <ArrowLeft className='size-3.5' />
                  All Tickets
               </Link>
               <span className='px-2 text-slate-300'>/</span>
               <span className='mr-2 font-medium text-slate-700'>
                  {clientCode}:{branchCode}
               </span>
            </p>
         </section>
         <section className='mb-4 flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white shadow-sm px-5 py-4'>
            <div className='flex flex-col gap-2'>
               <h1 className='flex items-center gap-3 text-lg font-semibold'>
                  {customer.name}
                  <ActiveBadge active={customer.isActive} />
               </h1>
               <p className='text-xs text-slate-500'>
                  ID {customer.clientCode}:{customer.branchCode}
                  {customer.headOfficeName ? ` · Head office: ${customer.headOfficeName}` : ''}
               </p>
               {facts.length ? (
                  <ul className='flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-800'>
                     {facts.map(({ icon: Icon, value }) => (
                        <li key={value} className='flex items-center gap-1.5'>
                           <Icon size={14} color='#636AFF' />
                           {value}
                        </li>
                     ))}
                  </ul>
               ) : null}
            </div>
            <Button
               render={<Link href={createHref} />}
               nativeButton={false}
               className='bg-blue-600 text-white hover:bg-blue-600/90'
            >
               <Plus className='size-4' /> Create ticket
            </Button>
         </section>
         <RecentTicketsOfCustomer customerId={customer.id} />
      </>
   );
}
