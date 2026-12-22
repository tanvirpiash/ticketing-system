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
      <span className='inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs whitespace-nowrap text-muted-foreground'>
         <Icon className='size-3.5 shrink-0' aria-hidden />
         {children}
      </span>
   );
}

const CARD = 'rounded-xl border bg-card text-card-foreground';

export default function ProfileInfo() {
   const trpc = useTRPC();
   const { data: me, isPending, error } = useQuery(trpc.user.me.queryOptions());

   if (isPending) {
      return (
         <div className={`${CARD} flex items-center gap-5 p-6`}>
            <Skeleton className='size-16 rounded-full' />
            <div className='flex w-full flex-col gap-3'>
               <Skeleton className='h-6 w-64' />
               <Skeleton className='h-4 w-96 max-w-full' />
            </div>
         </div>
      );
   }
   if (error) {
      return (
         <div className={`${CARD} p-6 text-sm text-destructive`}>Could not load profile: {error.message}</div>
      );
   }

   const copyId = me.employeeId;
   return (
      <div className={`${CARD} flex items-center gap-5 p-6 max-sm:flex-col max-sm:items-start`}>
         <Avatar className='size-16 rounded-full'>
            <AvatarFallback className='rounded-full bg-primary/10 text-xl font-semibold text-primary'>
               {initials(me.name)}
            </AvatarFallback>
         </Avatar>
         <div className='flex min-w-0 flex-1 flex-col gap-3'>
            <div className='flex flex-wrap items-start justify-between gap-3'>
               <div className='flex min-w-0 flex-wrap items-center gap-2'>
                  <h1 className='text-xl font-semibold tracking-tight text-foreground'>{me.name}</h1>
                  <Badge variant={me.role === 'admin' ? 'default' : 'secondary'} className='capitalize'>
                     <Shield className='size-3' />
                     {me.role}
                  </Badge>
                  {copyId && (
                     <span className='inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs text-muted-foreground'>
                        <span className='font-mono'>ID {copyId}</span>
                        <button
                           type='button'
                           aria-label='Copy employee ID'
                           className='rounded-sm p-0.5 transition-colors hover:bg-muted hover:text-foreground'
                           onClick={() => {
                              void navigator.clipboard
                                 .writeText(copyId)
                                 .then(() => toast.success('Employee ID copied'));
                           }}
                        >
                           <Copy className='size-3' />
                        </button>
                     </span>
                  )}
               </div>
               <EditProfileDialog me={me} />
            </div>
            <div className='flex flex-wrap items-center gap-2'>
               {me.designation && <Meta icon={Briefcase}>{me.designation}</Meta>}
               {me.department && <Meta icon={Building2}>{me.department}</Meta>}
               <Meta icon={Users}>{me.team?.name ?? 'No team'}</Meta>
               <Meta icon={Mail}>
                  <a href={`mailto:${me.email}`} className='text-primary underline-offset-4 hover:underline'>
                     {me.email}
                  </a>
               </Meta>
               {me.phone && (
                  <Meta icon={Phone}>
                     <a href={`tel:${me.phone}`} className='hover:text-foreground'>
                        {me.phone}
                     </a>
                  </Meta>
               )}
            </div>
         </div>
      </div>
   );
}
