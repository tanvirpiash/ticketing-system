import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';

export default function TicketsPage() {
   return (
      <div className='bg-white p-5'>
         <Suspense>
            <TicketListView scope='url' />
         </Suspense>
      </div>
   );
}
