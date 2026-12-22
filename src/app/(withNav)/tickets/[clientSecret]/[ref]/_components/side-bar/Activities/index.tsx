'use client';

import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { ActivityIcon } from '@/components/ticket/activity-icon';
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
      <section className='@container bg-white border-y border-[#f0f2f5]'>
         <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between z-50'>
            Activities
         </h2>
         <ol className='py-8 pl-8 pr-5'>
            {isPending ? (
               <li className='text-xs text-[#9BA5CA]'>Loading…</li>
            ) : error ? (
               <li className='text-xs text-red-600'>{error.message}</li>
            ) : data.length === 0 ? (
               <li className='text-xs text-[#9BA5CA]'>No activity yet.</li>
            ) : (
               data.map((a, index) => (
                  <li
                     key={a.id}
                     className={`relative pb-6 pl-7 ${index !== data.length - 1 ? 'border-l border-[#eaeaea]' : ''}`}
                  >
                     <ActivityIcon
                        type={a.type}
                        className='absolute -top-1 -left-4 outline outline-[#eaeaea]'
                     />
                     <p className='flex items-center gap-2 text-xs font-semibold leading-4 pt-1 pb-2'>
                        {a.title}
                        {a.isPrivate ? (
                           <Badge variant='outline' className='gap-1 px-1.5 py-0 text-[10px]'>
                              <Lock className='size-3' /> Private
                           </Badge>
                        ) : null}
                     </p>
                     {a.body ? (
                        <p className='text-xs leading-4 text-[#4b5563] whitespace-pre-line pb-2 line-clamp-4'>
                           {a.body}
                        </p>
                     ) : null}
                     <p className='text-xs leading-4 text-[#808080]'>
                        <span className='text-[#4069FF]'>{a.actorName ?? 'System'}</span> ·{' '}
                        {formatDateTime(a.createdAt)}
                     </p>
                  </li>
               ))
            )}
         </ol>
      </section>
   );
}
