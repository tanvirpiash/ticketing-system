'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useTicket } from '@/components/ticket/use-ticket';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initials } from '@/lib/format';
import { ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

/** Who currently works on the ticket: assignees of its open tasks. */
export default function AssignTicket() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data: tasks, isPending } = useQuery(trpc.task.listByTicket.queryOptions({ ticketId: ticket.id }));

   const assignees = new Map<string, { name: string; count: number }>();
   for (const t of tasks ?? []) {
      if (t.status !== 'open') continue;
      const key = t.assigneeId ?? 'unassigned';
      const prev = assignees.get(key);
      assignees.set(key, { name: t.assigneeName ?? 'Unknown', count: (prev?.count ?? 0) + 1 });
   }
   const taskTab = ticketUrl(ticket, 'task');

   return (
      <section className='@container pl-3 pr-4 bg-white border-y border-[#f0f2f5]'>
         <h2 className='flex items-center justify-between py-4 text-xs font-medium leading-[18px] text-[#949494]'>
            Assignees
            {ticket.status === 'open' ? (
               <Link
                  href={`${taskTab}?isModalOpen=true`}
                  className='text-[#0009FF] border border-[#0009FF] rounded px-2 py-1'
               >
                  Assign More
               </Link>
            ) : null}
         </h2>
         <div className='pb-5 flex flex-col gap-2 max-h-[120px] overflow-y-auto'>
            {isPending ? (
               <p className='text-xs text-[#9BA5CA]'>Loading…</p>
            ) : assignees.size === 0 ? (
               <p className='text-xs text-[#9BA5CA]'>No one is working on this ticket.</p>
            ) : (
               [...assignees].map(([id, a]) => (
                  <div
                     key={id}
                     className='text-xs font-normal leading-[18px] flex items-center justify-between'
                  >
                     <span className='flex items-center justify-start gap-3'>
                        <Avatar className='size-6 text-[10px]'>
                           <AvatarFallback>{initials(a.name)}</AvatarFallback>
                        </Avatar>
                        <span className='w-[180px] font-medium truncate'>{a.name}</span>
                     </span>
                     <Link href={taskTab} className='text-[#000AFFD9]'>
                        {a.count} open task{a.count === 1 ? '' : 's'}
                     </Link>
                  </div>
               ))
            )}
         </div>
      </section>
   );
}
