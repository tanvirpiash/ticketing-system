'use client';

import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { useTRPC } from '@/trpc/react';

export default function ProfileOverview() {
   const trpc = useTRPC();
   const { data: me, isPending, error } = useQuery(trpc.user.me.queryOptions());

   if (isPending) {
      return (
         <div className='grid gap-4 p-4 sm:grid-cols-2'>
            {Array.from({ length: 8 }, (_, i) => (
               <Skeleton key={i} className='h-10' />
            ))}
         </div>
      );
   }
   if (error) return <p className='p-4 text-sm text-red-500'>{error.message}</p>;

   const rows: [string, string | null][] = [
      ['Full name', me.name],
      ['Username', me.username],
      ['Email', me.email],
      ['Employee ID', me.employeeId],
      ['Designation', me.designation],
      ['Department', me.department],
      ['Phone', me.phone],
      ['Team', me.team?.name ?? null],
      ['Role', me.role === 'admin' ? 'Administrator' : 'User'],
   ];

   return (
      <>
         <div className='border-b border-border-color p-4'>
            <h2 className='font-semibold'>Overview</h2>
         </div>
         <dl className='grid gap-x-8 gap-y-4 p-4 sm:grid-cols-2'>
            {rows.map(([label, value]) => (
               <div key={label} className='flex flex-col gap-1'>
                  <dt className='text-sm text-[#69707D]'>{label}</dt>
                  <dd className='text-sm font-medium text-[#484C67]'>{value || '—'}</dd>
               </div>
            ))}
         </dl>
      </>
   );
}
