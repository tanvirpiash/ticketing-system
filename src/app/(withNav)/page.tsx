import type { Metadata } from 'next';
import { caller } from '@/trpc/server';
import AssignedToMyTeam from './_components/AssignedToMyTeam';
import AssignToMe from './_components/AssignToMe';
import CreateAndFindTicket from './_components/CreateAndFindTicket';
import ResolvedByMe from './_components/ResolvedByMe';
import ResolveTimeAvg from './_components/ResolveTimeAvg';
import ResponseTimeAvg from './_components/ResponseTimeAvg';
import TicketCreatedToday from './_components/TicketCreatedToday';
import TotalTicket from './_components/TotalTicket';
import TotalTicketResolved from './_components/TotalTicketResolved';
import Unassigned from './_components/Unassigned';
import Unresolved from './_components/Unresolved';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function Home() {
   const data = await caller.dashboard.overview();
   return (
      <div className='flex flex-col gap-4'>
         <div>
            <h1 className='text-xl font-semibold tracking-tight text-slate-900'>Dashboard</h1>
            <p className='text-sm text-slate-500'>Your tickets and your team&apos;s workload at a glance.</p>
         </div>
         <div className='grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <CreateAndFindTicket />
            <AssignToMe data={data.assignedToMe} />
            <ResolvedByMe data={data.resolvedByMe} />
         </div>
         <div className='grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Unresolved counts={data.teamOpen} />
            <AssignedToMyTeam counts={data.teamAll} />
            <Unassigned counts={data.unassigned} />
            <TicketCreatedToday counts={data.createdByMeToday} />
         </div>
         <div className='grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <TotalTicket total={data.totals.tickets} />
            <TotalTicketResolved total={data.totals.closed} />
            <ResponseTimeAvg hours={data.totals.avgResponseHours} />
            <ResolveTimeAvg hours={data.totals.avgResolveHours} />
         </div>
      </div>
   );
}
