import type { Metadata } from 'next';
import { format } from 'date-fns';
import { PageHeader } from '@/components/page-header';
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
   const today = format(new Date(), 'EEEE, d MMMM yyyy');
   return (
      <div className='flex flex-col gap-6'>
         <PageHeader
            eyebrow='Overview'
            title='Dashboard'
            description='Your tickets and your team’s workload at a glance.'
            actions={<p className='font-mono text-xs text-muted-foreground'>{today}</p>}
         />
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
