import { UserCheck } from 'lucide-react';
import Link from 'next/link';
import { DashCard, DashCardHeader, Figure } from './StatCard';
import type { DashboardOverview } from './types';

export function TodayTotal({
   today,
   total,
   todayHref,
   totalHref,
}: {
   today: number;
   total: number;
   todayHref: string;
   totalHref: string;
}) {
   return (
      <div className='mt-4 grid grid-cols-2 divide-x'>
         <Link href={todayHref} className='flex flex-col gap-1.5 pr-4 transition-opacity hover:opacity-80'>
            <Figure>{today}</Figure>
            <span className='eyebrow'>Today</span>
         </Link>
         <Link href={totalHref} className='flex flex-col gap-1.5 pl-4 transition-opacity hover:opacity-80'>
            <Figure>{total}</Figure>
            <span className='eyebrow'>Total</span>
         </Link>
      </div>
   );
}

export default function AssignToMe({ data }: { data: DashboardOverview['assignedToMe'] }) {
   return (
      <DashCard>
         <DashCardHeader label='Assigned to me' icon={UserCheck} />
         <TodayTotal
            today={data.today}
            total={data.total}
            todayHref='/assigned?range=today'
            totalHref='/assigned'
         />
      </DashCard>
   );
}
