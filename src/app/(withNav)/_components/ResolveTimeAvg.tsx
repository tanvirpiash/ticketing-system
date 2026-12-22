import { Hourglass } from 'lucide-react';
import { formatHours } from '@/lib/format';
import { DurationValue, StatCard } from './StatCard';

export default function ResolveTimeAvg({ hours }: { hours: number | null }) {
   return (
      <StatCard
         icon={Hourglass}
         title='Resolve time · avg'
         value={<DurationValue text={formatHours(hours)} />}
      />
   );
}
