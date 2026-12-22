import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function ApprovalActivitySetupPage() {
   return (
      <LookupCrudPage
         resource='approvalActivity'
         title='Approval Activity Setup'
         entityName='Approval activity'
         labels={{ name: 'Activity name' }}
      />
   );
}
