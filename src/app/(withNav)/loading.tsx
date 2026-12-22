import { Skeleton } from '@/components/ui/skeleton';

const card = 'rounded-xl border border-slate-200 bg-white shadow-sm';

export default function Loading() {
   return (
      <div className='flex flex-col gap-4' aria-busy='true' aria-label='Loading'>
         <Skeleton className='h-12 w-64 bg-slate-200/60' />
         <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Skeleton className={`h-44 lg:col-span-2 ${card}`} />
            <Skeleton className={`h-44 ${card}`} />
            <Skeleton className={`h-44 ${card}`} />
         </div>
         {[0, 1].map((row) => (
            <div key={row} className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
               {[0, 1, 2, 3].map((col) => (
                  <Skeleton key={col} className={`h-40 ${card}`} />
               ))}
            </div>
         ))}
      </div>
   );
}
