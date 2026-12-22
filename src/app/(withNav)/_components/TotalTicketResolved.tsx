import { StatCard } from './StatCard';

export default function TotalTicketResolved({ total }: { total: number }) {
   return <StatCard title='Total Ticket Resolved' value={total} />;
}
