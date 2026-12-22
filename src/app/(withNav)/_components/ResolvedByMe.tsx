import Link from 'next/link';
import { formatHours } from '@/lib/format';
import type { DashboardOverview } from './types';

export default function ResolvedByMe({ data }: { data: DashboardOverview['resolvedByMe'] }) {
   return (
      <div className='@container w-full rounded-xl border border-slate-200 bg-white shadow-sm p-4'>
         <div className='flex flex-col justify-center gap-6'>
            <h2 className='text-center text-sm font-medium text-slate-500'>Resolved by me</h2>
            <div className='flex justify-center'>
               <Link href='/resolved?range=today' className='border-r border-slate-200 p-3'>
                  <p className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-blue-600'>
                     {data.today}
                     <span className='text-sm text-slate-500'>Today</span>
                  </p>
               </Link>
               <Link href='/resolved' className='p-3'>
                  <p className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-blue-600'>
                     {data.total}
                     <span className='text-sm text-slate-500'>Total</span>
                  </p>
               </Link>
            </div>
         </div>
         <div className='flex items-center justify-center gap-1 p-3'>
            <p className='rounded-md bg-slate-100 px-2 py-1 text-sm font-medium text-slate-700'>
               {formatHours(data.avgResolveHours)}
            </p>
            <p className='text-sm text-slate-500'>Resolve Time (avg)</p>
         </div>
      </div>
   );
}
