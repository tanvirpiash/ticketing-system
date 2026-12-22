import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ComplaintSourcePage() {
   return (
      <LookupCrudPage
         resource='complaintSource'
         title='Complaint Source Info'
         entityName='Complaint source'
         labels={{ name: 'Source name' }}
      />
   );
}
