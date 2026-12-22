import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ComplaintSourceEntityPage() {
   return (
      <LookupCrudPage
         resource='sourceEntity'
         title='Complaint Source Entity'
         entityName='Source entity'
         labels={{ name: 'Entity name' }}
      />
   );
}
