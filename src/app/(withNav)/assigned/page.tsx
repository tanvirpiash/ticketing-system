import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';

export default function AssignedTicketsPage() {
   return (
      <div className='bg-white p-5'>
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
