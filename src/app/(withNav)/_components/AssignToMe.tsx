import Link from 'next/link';
import type { DashboardOverview } from './types';

export default function AssignToMe({ data }: { data: DashboardOverview['assignedToMe'] }) {
   return (
      <div className='@container flex w-full flex-col items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
         <h2 className='text-center text-sm font-medium text-slate-500'>Assigned to me</h2>
         <div className='flex justify-center'>
            <div className='border-r border-slate-200 p-3'>
               <Link
                  href='/assigned?range=today'
                  className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-blue-600'
               >
                  {data.today}
                  <span className='text-sm text-slate-500'>Today</span>
               </Link>
            </div>
            <div className='p-3'>
               <Link
                  href='/assigned'
                  className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-blue-600'
               >
                  {data.total}
                  <span className='text-sm text-slate-500'>Total</span>
               </Link>
            </div>
         </div>
      </div>
   );
}
