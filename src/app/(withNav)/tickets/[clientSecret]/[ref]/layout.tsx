import { TRPCError } from '@trpc/server';
import { notFound } from 'next/navigation';
import { SectionHeader } from '@/components/ticket/section';
import { getQueryClient, HydrateClient, caller, trpc } from '@/trpc/server';
import Header from './_components/Header';
import Nav from './_components/Nav';
import Activities from './_components/side-bar/Activities';
import KeyDetails from './_components/side-bar/KeyDetails';
import AssignTicket from './_components/side-bar/KeyDetails/AssignTicket';
import CustomerInfo from './_components/side-bar/KeyDetails/CustomerInfo';
import RecentTickets from './_components/side-bar/KeyDetails/RecentTickets';
import TaskList from './_components/side-bar/KeyDetails/TaskList';

async function loadTicket(refNo: string) {
   try {
      return await caller.ticket.byRef({ refNo });
   } catch (err) {
      if (err instanceof TRPCError && err.code === 'NOT_FOUND') return null;
      throw err;
   }
}

export default async function TicketDetailsLayout({
   children,
   params,
}: LayoutProps<'/tickets/[clientSecret]/[ref]'>) {
   const { ref } = await params;
   const refNo = decodeURIComponent(ref);
   const ticket = await loadTicket(refNo);
   if (!ticket) notFound();

   // Seed the client cache so `useTicket()` (useSuspenseQuery) renders without a round-trip.
   getQueryClient().setQueryData(trpc.ticket.byRef.queryKey({ refNo }), ticket);

   return (
      <HydrateClient>
         <div className='overflow-hidden rounded-xl border bg-card text-card-foreground'>
            <Header />
            <Nav />
         </div>
         <div className='flex w-full flex-col gap-4 pt-4 lg:flex-row lg:items-start'>
            <div className='w-full min-w-0 flex-1 overflow-hidden rounded-xl border bg-card text-card-foreground'>
               {children}
            </div>
            <aside className='w-full shrink-0 lg:w-[340px] divide-y divide-border overflow-hidden rounded-xl border bg-card text-card-foreground'>
               <div>
                  <SectionHeader title='Key Details' />
                  <CustomerInfo />
                  <KeyDetails />
               </div>
               <AssignTicket />
               <TaskList />
               <RecentTickets />
               <Activities />
            </aside>
         </div>
      </HydrateClient>
   );
}
