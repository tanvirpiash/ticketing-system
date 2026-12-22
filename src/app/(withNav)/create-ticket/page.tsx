import { Suspense } from 'react';

import { CreateTicketView } from './_components/CreateTicketView';

export default function CreateTicketPage() {
   return (
      <Suspense>
         <CreateTicketView />
      </Suspense>
   );
}
