import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function AssignedToMyTeam({ counts }: { counts: SeverityCounts | null }) {
   return (
      <SeverityCountCard
         title='Assigned To My Team'
         counts={counts}
         href='/tickets'
         emptyNote='You are not a member of any team yet. Ask an administrator to add you to one.'
      />
   );
}
