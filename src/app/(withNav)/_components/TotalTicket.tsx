import { StatCard } from './StatCard';

export default function TotalTicket({ total }: { total: number }) {
   return <StatCard title='Total Ticket' value={total} />;
}
