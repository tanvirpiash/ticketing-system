import { TRPCError } from '@trpc/server';
import { ArrowLeft, Briefcase, Mail, MapPin, Phone, Plus, User } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActiveBadge } from '@/components/tickets/badges';
import { Button } from '@/components/ui/button';
import { initials } from '@/lib/format';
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
         <section className='sticky top-0 z-50 mb-4 rounded-xl border bg-card px-5 py-3 text-card-foreground'>
            <nav aria-label='Breadcrumb'>
               <ol className='flex items-center gap-2 text-sm'>
                  <li>
                     <Link
                        href='/tickets'
                        className='flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground'
                     >
                        <ArrowLeft className='size-4' />
                        All Tickets
                     </Link>
                  </li>
                  <li aria-hidden className='text-muted-foreground/50'>
                     /
                  </li>
                  <li aria-current='page' className='font-mono text-sm font-medium text-foreground'>
                     {clientCode}:{branchCode}
                  </li>
               </ol>
            </nav>
         </section>
         <section className='mb-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-card p-5 text-card-foreground'>
            <div className='flex min-w-0 items-start gap-4'>
               <span className='flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary'>
                  {initials(customer.name)}
               </span>
               <div className='flex min-w-0 flex-col gap-1.5'>
                  <h1 className='flex flex-wrap items-center gap-3 text-xl font-semibold tracking-tight text-foreground'>
                     {customer.name}
                     <ActiveBadge active={customer.isActive} />
                  </h1>
                  <p className='text-sm text-muted-foreground'>
                     ID{' '}
                     <span className='font-mono'>
                        {customer.clientCode}:{customer.branchCode}
                     </span>
                     {customer.headOfficeName ? ` · Head office: ${customer.headOfficeName}` : ''}
                  </p>
                  {facts.length ? (
                     <ul className='mt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-foreground'>
                        {facts.map(({ icon: Icon, value }) => (
                           <li key={value} className='flex items-center gap-1.5'>
                              <Icon className='size-4 text-muted-foreground' aria-hidden />
                              {value}
                           </li>
                        ))}
                     </ul>
                  ) : null}
               </div>
            </div>
            <Button render={<Link href={createHref} />} nativeButton={false}>
               <Plus className='size-4' /> Create ticket
            </Button>
         </section>
         <RecentTicketsOfCustomer customerId={customer.id} />
      </>
   );
}
