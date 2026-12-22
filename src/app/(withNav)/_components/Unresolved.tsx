import { CircleDashed } from 'lucide-react';
import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function Unresolved({ counts }: { counts: SeverityCounts | null }) {
   return (
      <SeverityCountCard
         icon={CircleDashed}
         title='Unresolved · my team'
         counts={counts}
         href='/tickets?status=open'
         emptyNote='You are not a member of any team yet. Ask an administrator to add you to one.'
      />
   );
}
