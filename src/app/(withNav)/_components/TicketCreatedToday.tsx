import { FilePlus2 } from 'lucide-react';
import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function TicketCreatedToday({ counts }: { counts: SeverityCounts }) {
   return <SeverityCountCard icon={FilePlus2} title='Created by me today' counts={counts} />;
}
