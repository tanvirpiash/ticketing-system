import type { Metadata } from 'next';
import { getQueryClient, HydrateClient, trpc } from '@/trpc/server';
import QualificationTable from './_components/QualificationTable';

export const metadata: Metadata = { title: 'Academic qualification' };

export default function AcademicQualificationPage() {
   void getQueryClient().prefetchQuery(trpc.profile.qualifications.queryOptions());
   return (
      <HydrateClient>
         <QualificationTable />
      </HydrateClient>
   );
}
