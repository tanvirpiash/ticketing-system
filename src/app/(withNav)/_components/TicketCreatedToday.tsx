import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function TicketCreatedToday({ counts }: { counts: SeverityCounts }) {
   return <SeverityCountCard title='Ticket I Created Today' counts={counts} />;
}
