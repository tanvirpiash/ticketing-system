import type { RouterOutputs } from '@/server/api/root';

export type DashboardOverview = RouterOutputs['dashboard']['overview'];
export type SeverityCounts = NonNullable<DashboardOverview['teamOpen']>;
