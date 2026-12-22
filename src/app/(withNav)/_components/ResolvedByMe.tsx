import { CircleCheck } from 'lucide-react';
import { formatHours } from '@/lib/format';
import { TodayTotal } from './AssignToMe';
import { DashCard, DashCardHeader } from './StatCard';
import type { DashboardOverview } from './types';

export default function ResolvedByMe({ data }: { data: DashboardOverview['resolvedByMe'] }) {
   return (
      <DashCard>
         <DashCardHeader label='Resolved by me' icon={CircleCheck} />
         <TodayTotal
            today={data.today}
            total={data.total}
            todayHref='/resolved?range=today'
            totalHref='/resolved'
         />
         <p className='mt-4 text-sm text-muted-foreground'>
            Avg. resolve time{' '}
            <span className='font-mono font-semibold text-foreground'>
               {formatHours(data.avgResolveHours)}
            </span>
         </p>
      </DashCard>
   );
}
