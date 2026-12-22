import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';

export default function AssignedTicketsPage() {
   return (
      <Suspense>
         <TicketListView
            scope='assignedToMe'
            title='Assigned to me'
            description='Tickets where you have (or had) a task.'
         />
      </Suspense>
   );
}
