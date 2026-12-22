import Link from 'next/link';
import type { DashboardOverview } from './types';

export default function AssignToMe({ data }: { data: DashboardOverview['assignedToMe'] }) {
   return (
      <div className='@container flex w-[286px] flex-col items-center gap-6 bg-white p-4'>
         <h2 className='text-center text-sm font-semibold text-[#878A99]'>Assigned to me</h2>
         <div className='flex justify-center'>
            <div className='border-r-2 p-3'>
               <Link href='/assigned?range=today' className='flex items-center gap-1 text-4xl text-[#000AFF]'>
                  {data.today}
                  <span className='text-sm text-[#878A99]'>Today</span>
               </Link>
            </div>
            <div className='p-3'>
               <Link href='/assigned' className='flex items-center gap-1 text-4xl text-[#000AFF]'>
                  {data.total}
                  <span className='text-sm text-[#878A99]'>Total</span>
               </Link>
            </div>
         </div>
      </div>
   );
}
