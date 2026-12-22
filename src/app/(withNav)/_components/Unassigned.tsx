import { SeverityCountCard } from './SeverityCountCard';
import type { SeverityCounts } from './types';

export default function Unassigned({ counts }: { counts: SeverityCounts }) {
   return <SeverityCountCard title='Unassigned' counts={counts} href='/tickets?scope=unassigned' />;
}
