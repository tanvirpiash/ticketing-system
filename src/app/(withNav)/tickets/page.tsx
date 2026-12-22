import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';

export default function TicketsPage() {
   return (
      <div className='rounded-xl border border-slate-200 bg-white shadow-sm p-5'>
         <Suspense>
            <TicketListView scope='url' />
         </Suspense>
      </div>
   );
}
