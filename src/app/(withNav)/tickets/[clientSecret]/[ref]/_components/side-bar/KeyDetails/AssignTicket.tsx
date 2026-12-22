'use client';

import { useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/ticket/section';
import { useTicket } from '@/components/ticket/use-ticket';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
      <section aria-labelledby='assignees-title'>
         <SectionHeader
            title={<span id='assignees-title'>Assignees</span>}
            actions={
               ticket.status === 'open' ? (
                  <Button
                     variant='outline'
                     size='sm'
                     render={<Link href={`${taskTab}?isModalOpen=true`} />}
                     nativeButton={false}
                  >
                     <UserPlus className='size-3.5' /> Assign More
                  </Button>
               ) : null
            }
         />
         <div className='flex max-h-40 flex-col gap-3 overflow-y-auto px-5 py-4'>
            {isPending ? (
               <p className='text-sm text-muted-foreground'>Loading…</p>
            ) : assignees.size === 0 ? (
               <p className='text-sm text-muted-foreground'>No one is working on this ticket.</p>
            ) : (
               [...assignees].map(([id, a]) => (
                  <div key={id} className='flex items-center justify-between gap-3'>
                     <span className='flex min-w-0 items-center gap-2.5'>
                        <Avatar className='size-7'>
                           <AvatarFallback className='bg-primary/10 text-xs font-medium text-primary'>
                              {initials(a.name)}
                           </AvatarFallback>
                        </Avatar>
                        <span className='truncate text-sm font-medium text-foreground'>{a.name}</span>
                     </span>
                     <Link
                        href={taskTab}
                        className='shrink-0 text-xs text-primary underline-offset-4 hover:text-primary/80 hover:underline'
                     >
                        {a.count} open task{a.count === 1 ? '' : 's'}
                     </Link>
                  </div>
               ))
            )}
         </div>
      </section>
   );
}
