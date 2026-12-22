'use client';

import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { ActivityIcon } from '@/components/ticket/activity-icon';
import { SectionHeader } from '@/components/ticket/section';
import { useTicket } from '@/components/ticket/use-ticket';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/format';
import { useTRPC } from '@/trpc/react';

export default function Activities() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data, isPending, error } = useQuery(
      trpc.activity.listByTicket.queryOptions({ ticketId: ticket.id }),
   );

   return (
      <section aria-labelledby='activities-title'>
         <SectionHeader title={<span id='activities-title'>Activities</span>} />
         <div className='px-5 py-5'>
            {isPending ? (
               <p className='text-sm text-muted-foreground'>Loading…</p>
            ) : error ? (
               <p className='text-sm text-destructive'>{error.message}</p>
            ) : data.length === 0 ? (
               <p className='text-sm text-muted-foreground'>No activity yet.</p>
            ) : (
               <ol className='ml-3.5 border-l border-border'>
                  {data.map((a) => (
                     <li key={a.id} className='relative pb-5 pl-6 last:pb-0'>
                        <ActivityIcon
                           type={a.type}
                           className='absolute top-0 -left-3.5 size-7 ring-4 ring-card'
                        />
                        <p className='flex flex-wrap items-center gap-2 text-sm font-medium text-foreground'>
                           {a.title}
                           {a.isPrivate ? (
                              <Badge
                                 variant='outline'
                                 className='gap-1 border-transparent bg-warning/10 px-1.5 py-0 text-xs text-warning'
                              >
                                 <Lock className='size-3' /> Private
                              </Badge>
                           ) : null}
                        </p>
                        {a.body ? (
                           <p className='mt-1 line-clamp-4 text-sm whitespace-pre-line text-muted-foreground'>
                              {a.body}
                           </p>
                        ) : null}
                        <p className='mt-1 text-xs text-muted-foreground'>
                           <span className='font-medium text-foreground'>{a.actorName ?? 'System'}</span> ·{' '}
                           <time dateTime={a.createdAt.toISOString()}>{formatDateTime(a.createdAt)}</time>
                        </p>
                     </li>
                  ))}
               </ol>
            )}
         </div>
      </section>
   );
}
