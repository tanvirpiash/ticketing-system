import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ProcessEventSetupPage() {
   return (
      <LookupCrudPage
         resource='processEvent'
         title='Process Event Setup'
         entityName='Process event'
         labels={{ name: 'Event name' }}
      />
   );
}
