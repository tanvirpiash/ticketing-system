import { TRPCError } from '@trpc/server';
import { notFound } from 'next/navigation';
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
         <div className='overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'>
            <Header />
            <Nav />
         </div>
         <div className='flex w-full items-start gap-4 pt-4'>
            <div className='min-w-0 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'>
               {children}
            </div>
            <aside className='w-[340px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'>
               <div className='KeyDetails'>
                  <h2 className='text-sm font-bold leading-5 border-b border-slate-200 bg-slate-50 py-3 px-5 flex items-center justify-between z-50'>
                     Key Details
                  </h2>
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
