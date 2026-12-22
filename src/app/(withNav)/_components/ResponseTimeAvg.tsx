import { formatHours } from '@/lib/format';
import { DurationValue, StatCard } from './StatCard';

export default function ResponseTimeAvg({ hours }: { hours: number | null }) {
   return <StatCard title='Response Time (avg)' value={<DurationValue text={formatHours(hours)} />} />;
}
