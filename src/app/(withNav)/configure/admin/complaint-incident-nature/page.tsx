import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ComplaintIncidentNaturePage() {
   return (
      <LookupCrudPage
         resource='incidentNature'
         title='Complaint Incident Nature'
         entityName='Incident nature'
         labels={{ name: 'Incident nature' }}
      />
   );
}
