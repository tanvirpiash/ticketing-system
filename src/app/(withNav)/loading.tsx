import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
   return (
      <div className='flex flex-col gap-2' aria-busy='true' aria-label='Loading'>
         <div className='flex flex-wrap items-stretch gap-2'>
            <Skeleton className='h-44 w-full max-w-[581px] bg-white' />
            <Skeleton className='h-44 w-[286px] bg-white' />
            <Skeleton className='h-44 w-[286px] bg-white' />
         </div>
         {[0, 1].map((row) => (
            <div key={row} className='flex flex-wrap items-stretch gap-2'>
               {[0, 1, 2, 3].map((col) => (
                  <Skeleton key={col} className='h-40 w-[286px] bg-white' />
               ))}
            </div>
         ))}
      </div>
   );
}
