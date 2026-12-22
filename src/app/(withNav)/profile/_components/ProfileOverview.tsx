'use client';

import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { useTRPC } from '@/trpc/react';

export default function ProfileOverview() {
   const trpc = useTRPC();
   const { data: me, isPending, error } = useQuery(trpc.user.me.queryOptions());

   if (isPending) {
      return (
         <div className='grid gap-4 p-5 sm:grid-cols-2'>
            {Array.from({ length: 8 }, (_, i) => (
               <Skeleton key={i} className='h-10' />
            ))}
         </div>
      );
   }
   if (error) return <p className='p-5 text-sm text-destructive'>{error.message}</p>;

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
         <div className='border-b border-border px-5 py-3.5'>
            <h2 className='text-sm font-semibold text-foreground'>Overview</h2>
            <p className='text-xs text-muted-foreground'>Your account and contact details.</p>
         </div>
         <dl className='grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 xl:grid-cols-3'>
            {rows.map(([label, value]) => (
               <div key={label} className='flex flex-col gap-1'>
                  <dt className='text-xs font-medium text-muted-foreground'>{label}</dt>
                  <dd className='text-sm break-words text-foreground'>
                     {value || <span className='text-muted-foreground'>—</span>}
                  </dd>
               </div>
            ))}
         </dl>
      </>
   );
}
