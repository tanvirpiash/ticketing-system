import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ProcessInfoPage() {
   return (
      <LookupCrudPage
         resource='processInfo'
         title='Process Info'
         entityName='Process'
         labels={{ name: 'Process name' }}
      />
   );
}
