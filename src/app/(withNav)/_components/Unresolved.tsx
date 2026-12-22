import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function Unresolved({ counts }: { counts: SeverityCounts | null }) {
   return (
      <SeverityCountCard
         title='Unresolved (My Team)'
         counts={counts}
         href='/tickets?status=open'
         emptyNote='You are not a member of any team yet. Ask an administrator to add you to one.'
      />
   );
}
