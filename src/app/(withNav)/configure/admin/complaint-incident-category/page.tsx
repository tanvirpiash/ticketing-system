import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ComplaintIncidentCategoryPage() {
   return (
      <LookupCrudPage
         resource='incidentCategory'
         title='Complaint Incident Category'
         entityName='Incident category'
         labels={{ name: 'Category name' }}
      />
   );
}
