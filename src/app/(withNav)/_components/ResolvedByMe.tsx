import Link from 'next/link';
import { formatHours } from '@/lib/format';
import type { DashboardOverview } from './types';

export default function ResolvedByMe({ data }: { data: DashboardOverview['resolvedByMe'] }) {
   return (
      <div className='@container w-[286px] bg-white p-4'>
         <div className='flex flex-col justify-center gap-6'>
            <h2 className='text-center text-sm font-semibold text-[#878A99]'>Resolved by me</h2>
            <div className='flex justify-center'>
               <Link href='/resolved?range=today' className='border-r-2 p-3'>
                  <p className='flex items-center gap-1 text-4xl text-[#000AFF]'>
                     {data.today}
                     <span className='text-sm text-[#878A99]'>Today</span>
                  </p>
               </Link>
               <Link href='/resolved' className='p-3'>
                  <p className='flex items-center gap-1 text-4xl text-[#000AFF]'>
                     {data.total}
                     <span className='text-sm text-[#878A99]'>Total</span>
                  </p>
               </Link>
            </div>
         </div>
         <div className='flex items-center justify-center gap-1 p-3'>
            <p className='rounded-md bg-[#fceeee] p-2 text-sm text-[#DD4646]'>
               {formatHours(data.avgResolveHours)}
            </p>
            <p className='text-sm text-[#878A99]'>Resolve Time (avg)</p>
         </div>
      </div>
   );
}
