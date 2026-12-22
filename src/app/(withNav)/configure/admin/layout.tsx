import { ShieldAlertIcon } from 'lucide-react';

import { requireSession } from '@/lib/session';

import AdminLayout from './_components/Layout';

export default async function ConfigureAdminLayout({ children }: LayoutProps<'/configure/admin'>) {
   const session = await requireSession();

   if (session.user.role !== 'admin') {
      return (
         <div className='mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white shadow-sm p-8 text-center'>
            <ShieldAlertIcon className='size-10 text-amber-500' />
            <h2 className='text-lg font-semibold'>You need admin access</h2>
            <p className='text-sm text-slate-500'>
               The configuration pages are only available to administrators. Ask an admin to grant you access.
            </p>
         </div>
      );
   }

   return <AdminLayout>{children}</AdminLayout>;
}
