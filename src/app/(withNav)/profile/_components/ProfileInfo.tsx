'use client';

import { useQuery } from '@tanstack/react-query';
import { Briefcase, Building2, Copy, Mail, Phone, Shield, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { initials } from '@/lib/format';
import { useTRPC } from '@/trpc/react';
import EditProfileDialog from './EditProfileDialog';

function Meta({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
   return (
      <span className='flex items-center justify-start gap-1 whitespace-nowrap text-sm font-normal'>
         <Icon className='h-4 w-4 text-slate-500' aria-hidden />
         {children}
      </span>
   );
}

export default function ProfileInfo() {
   const trpc = useTRPC();
   const { data: me, isPending, error } = useQuery(trpc.user.me.queryOptions());

   if (isPending) {
      return (
         <div className='flex items-center gap-7 rounded-xl border border-slate-200 bg-white p-8 shadow-sm'>
            <Skeleton className='h-20 w-20 rounded-lg' />
            <div className='flex w-full flex-col gap-3'>
               <Skeleton className='h-8 w-64' />
               <Skeleton className='h-4 w-96 max-w-full' />
            </div>
         </div>
      );
   }
   if (error) {
      return (
         <div className='mb-2 bg-white p-8 text-sm text-red-500'>Could not load profile: {error.message}</div>
      );
   }

   const copyId = me.employeeId;
   return (
      <div className='mb-2 flex items-center gap-7 bg-white p-8 max-sm:flex-col max-sm:items-start'>
         <Avatar className='h-20 w-20 rounded-lg border'>
            <AvatarFallback className='rounded-lg bg-menu-item-bg text-2xl font-semibold text-primary'>
               {initials(me.name)}
            </AvatarFallback>
         </Avatar>
         <div className='flex w-full flex-col gap-2'>
            <div className='flex flex-wrap justify-between gap-2'>
               <div className='flex flex-wrap items-end gap-4'>
                  <h1 className='text-3xl font-bold'>{me.name}</h1>
                  {copyId && (
                     <div className='flex items-center gap-1 rounded-full border px-2'>
                        <p className='text-sm font-medium'>ID - {copyId}</p>
                        <button
                           type='button'
                           aria-label='Copy employee ID'
                           onClick={() => {
                              void navigator.clipboard
                                 .writeText(copyId)
                                 .then(() => toast.success('Employee ID copied'));
                           }}
                        >
                           <Copy className='h-3.5 w-3.5' />
                        </button>
                     </div>
                  )}
                  <Badge variant={me.role === 'admin' ? 'default' : 'secondary'} className='capitalize'>
                     <Shield className='mr-1 h-3 w-3' />
                     {me.role}
                  </Badge>
               </div>
               <EditProfileDialog me={me} />
            </div>
            <p className='flex flex-nowrap items-center gap-4 overflow-x-auto'>
               {me.designation && <Meta icon={Briefcase}>{me.designation}</Meta>}
               {me.department && <Meta icon={Building2}>{me.department}</Meta>}
               <Meta icon={Users}>{me.team?.name ?? 'No team'}</Meta>
               <Meta icon={Mail}>
                  <a href={`mailto:${me.email}`} className='text-blue-600'>
                     {me.email}
                  </a>
               </Meta>
               {me.phone && (
                  <Meta icon={Phone}>
                     <a href={`tel:${me.phone}`}>{me.phone}</a>
                  </Meta>
               )}
            </p>
         </div>
      </div>
   );
}
