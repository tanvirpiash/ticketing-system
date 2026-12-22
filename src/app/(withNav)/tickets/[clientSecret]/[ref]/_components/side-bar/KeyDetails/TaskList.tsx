'use client';

import { useQuery } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import Link from 'next/link';
import { useTicket } from '@/components/ticket/use-ticket';
import { Badge } from '@/components/ui/badge';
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
      <section className='@container bg-white border-y border-[#f0f2f5]'>
         <h2 className='flex items-center justify-between pl-3 pr-4 py-4 text-xs font-medium leading-[18px] text-[#949494]'>
            Task List
            {ticket.status === 'open' ? (
               <Link
                  href={`${taskTab}?isModalOpen=true`}
                  className='text-[#0009FF] border border-[#0009FF] rounded px-2 py-1'
               >
                  Add
               </Link>
            ) : null}
         </h2>
         <div className='px-3 pb-5 flex flex-col gap-2 max-h-[160px] overflow-y-auto'>
            {isPending ? (
               <p className='text-xs text-[#9BA5CA]'>Loading…</p>
            ) : !data?.length ? (
               <p className='text-xs text-[#9BA5CA]'>No tasks yet.</p>
            ) : (
               data.map((task) => (
                  <div key={task.id} className='flex flex-col gap-1'>
                     <h3 className='text-xs font-normal leading-[18px] flex items-center justify-start'>
                        <ListChecks size={18} color='#7F7F80' className='mr-2 shrink-0' />
                        <Tooltip>
                           <TooltipTrigger
                              render={<Link href={taskTab} />}
                              className='text-[#000AFFD9] w-[150px] truncate'
                           >
                              {task.description}
                           </TooltipTrigger>
                           <TooltipContent>
                              <p className='text-xs font-normal leading-[18px] max-w-xs'>
                                 {task.description}
                              </p>
                           </TooltipContent>
                        </Tooltip>
                        <span className='ml-auto text-[#050918] font-medium whitespace-nowrap'>
                           {formatDateTime(task.createdAt)}
                        </span>
                     </h3>
                     <p className='text-xs font-normal leading-[18px] flex items-center justify-start px-[26px] gap-3'>
                        <span className='text-[#9BA5CA] truncate'>{task.assigneeName ?? '—'}</span>
                        <Badge
                           variant='outline'
                           className={cn(
                              'rounded-full text-xs font-medium leading-5 py-0 capitalize',
                              task.status === 'open'
                                 ? 'border-transparent bg-blue-100 text-blue-700'
                                 : 'border-transparent bg-emerald-100 text-emerald-700',
                           )}
                        >
                           {task.status}
                        </Badge>
                     </p>
                  </div>
               ))
            )}
         </div>
      </section>
   );
}
