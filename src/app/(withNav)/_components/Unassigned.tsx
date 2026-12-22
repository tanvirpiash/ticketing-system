import { Inbox } from 'lucide-react';
import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function Unassigned({ counts }: { counts: SeverityCounts }) {
   return (
      <SeverityCountCard icon={Inbox} title='Unassigned' counts={counts} href='/tickets?scope=unassigned' />
   );
}
