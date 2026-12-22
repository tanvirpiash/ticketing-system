import { Archive } from 'lucide-react';
import { Figure, StatCard } from './StatCard';

export default function TotalTicketResolved({ total }: { total: number }) {
   return <StatCard icon={Archive} title='Tickets resolved' value={<Figure>{total}</Figure>} />;
}
