import { Suspense } from 'react';

import { TicketListView } from '@/components/tickets/TicketListView';
import { RESOLVED_TICKET_COLUMNS } from '@/components/tickets/ticket-columns';

export default function ResolvedTicketsPage() {
   return (
      <div className='rounded-xl border border-slate-200 bg-white shadow-sm p-5'>
         <Suspense>
            <TicketListView
               scope='resolvedByMe'
               title='Resolved by me'
               description='Tickets you closed.'
               defaultVisibleColumns={RESOLVED_TICKET_COLUMNS}
            />
         </Suspense>
      </div>
   );
}
