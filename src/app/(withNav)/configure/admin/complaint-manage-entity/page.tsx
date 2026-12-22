import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ComplaintManageEntityPage() {
   return (
      <LookupCrudPage
         resource='manageEntity'
         title='Complaint Manage Entity'
         entityName='Manage entity'
         labels={{ name: 'Entity name' }}
      />
   );
}
