import { LookupCrudPage } from '@/components/admin/lookup-page';

export default function CustomerCategoryPage() {
   return (
      <LookupCrudPage
         resource='customerCategory'
         title='Customer Category'
         entityName='Customer category'
         labels={{ name: 'Category name' }}
      />
   );
}
