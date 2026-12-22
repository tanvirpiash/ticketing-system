'use client';

import { useQuery } from '@tanstack/react-query';
import { ListChecks, Plus } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/ticket/section';
import { useTicket } from '@/components/ticket/use-ticket';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatDateTime } from '@/lib/format';
import { ticketUrl } from '@/lib/ticket-url';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';

export default function TaskList() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data, isPending } = useQuery(trpc.task.listByTicket.queryOptions({ ticketId: ticket.id }));
   const taskTab = ticketUrl(ticket, 'task');

   return (
      <section aria-labelledby='sidebar-tasks-title'>
         <SectionHeader
            title={<span id='sidebar-tasks-title'>Task List</span>}
            actions={
               ticket.status === 'open' ? (
                  <Button
                     variant='outline'
                     size='sm'
                     render={<Link href={`${taskTab}?isModalOpen=true`} />}
                     nativeButton={false}
                  >
                     <Plus className='size-3.5' /> Add
                  </Button>
               ) : null
            }
         />
         <ul className='flex max-h-52 flex-col gap-3 overflow-y-auto px-5 py-4'>
            {isPending ? (
               <li className='text-sm text-muted-foreground'>Loading…</li>
            ) : !data?.length ? (
               <li className='text-sm text-muted-foreground'>No tasks yet.</li>
            ) : (
               data.map((task) => (
                  <li key={task.id} className='flex items-start gap-2.5'>
                     <ListChecks className='mt-0.5 size-4 shrink-0 text-muted-foreground' aria-hidden />
                     <div className='flex min-w-0 flex-1 flex-col gap-1'>
                        <div className='flex items-center justify-between gap-2'>
                           <Tooltip>
                              <TooltipTrigger
                                 render={<Link href={taskTab} />}
                                 className='min-w-0 truncate text-sm font-medium text-foreground hover:text-primary'
                              >
                                 {task.description}
                              </TooltipTrigger>
                              <TooltipContent>
                                 <p className='max-w-xs text-xs'>{task.description}</p>
                              </TooltipContent>
                           </Tooltip>
                           <Badge
                              variant='outline'
                              className={cn(
                                 'shrink-0 border-transparent capitalize',
                                 task.status === 'open'
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-success/10 text-success',
                              )}
                           >
                              {task.status}
                           </Badge>
                        </div>
                        <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                           <span className='truncate'>{task.assigneeName ?? '—'}</span>
                           <span aria-hidden>·</span>
                           <span className='whitespace-nowrap'>{formatDateTime(task.createdAt)}</span>
                        </p>
                     </div>
                  </li>
               ))
            )}
         </ul>
      </section>
   );
}
