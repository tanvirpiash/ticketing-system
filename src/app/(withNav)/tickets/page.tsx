import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';

export default function TicketsPage() {
   return (
      <Suspense>
         <TicketListView scope='url' />
      </Suspense>
   );
}
