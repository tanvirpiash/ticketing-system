import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';

export default function AssignedTicketsPage() {
   return (
      <div className='rounded-xl border border-slate-200 bg-white shadow-sm p-5'>
         <Suspense>
            <TicketListView
               scope='assignedToMe'
               title='Assigned to me'
               description='Tickets where you have (or had) a task.'
            />
         </Suspense>
      </div>
   );
}
