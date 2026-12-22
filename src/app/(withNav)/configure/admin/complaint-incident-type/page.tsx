import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ComplaintIncidentTypePage() {
   return (
      <LookupCrudPage
         resource='incidentType'
         title='Complaint Incident Type'
         entityName='Incident type'
         labels={{ name: 'Type name' }}
      />
   );
}
