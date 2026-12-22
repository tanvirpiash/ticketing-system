import { Timer } from 'lucide-react';
import { formatHours } from '@/lib/format';
import { DurationValue, StatCard } from './StatCard';

export default function ResponseTimeAvg({ hours }: { hours: number | null }) {
   return (
      <StatCard
         icon={Timer}
         title='Response time · avg'
         value={<DurationValue text={formatHours(hours)} />}
      />
   );
}
