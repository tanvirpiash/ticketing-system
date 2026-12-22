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
         <Header />
         <Nav />
         <div className='flex items-stretch justify-between w-full py-1'>
            <div className='w-[calc(100%-364px)] bg-white'>{children}</div>
            <aside className='w-[360px]'>
               <div className='KeyDetails'>
                  <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between z-50'>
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
