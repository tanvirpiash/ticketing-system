import { ShieldAlertIcon } from 'lucide-react';

import { requireSession } from '@/lib/session';

import AdminLayout from './_components/Layout';

export default async function ConfigureAdminLayout({ children }: LayoutProps<'/configure/admin'>) {
   const session = await requireSession();

   if (session.user.role !== 'admin') {
      return (
         <div className='mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-xl border bg-card p-8 text-center text-card-foreground'>
            <span className='flex size-12 items-center justify-center rounded-full bg-warning/10 text-warning'>
               <ShieldAlertIcon className='size-6' />
            </span>
            <h2 className='text-base font-semibold text-foreground'>You need admin access</h2>
            <p className='text-sm text-muted-foreground'>
               The configuration pages are only available to administrators. Ask an admin to grant you access.
            </p>
         </div>
      );
   }

   return <AdminLayout>{children}</AdminLayout>;
}
