import { formatHours } from '@/lib/format';
import { DurationValue, StatCard } from './StatCard';

export default function ResolveTimeAvg({ hours }: { hours: number | null }) {
   return <StatCard title='Resolve Time (avg)' value={<DurationValue text={formatHours(hours)} />} />;
}
