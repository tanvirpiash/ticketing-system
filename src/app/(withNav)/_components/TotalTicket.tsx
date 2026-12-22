import { Ticket } from 'lucide-react';
import { Figure, StatCard } from './StatCard';

export default function TotalTicket({ total }: { total: number }) {
   return <StatCard icon={Ticket} title='Total tickets' value={<Figure>{total}</Figure>} />;
}
