'use client';

import { useQuery } from '@tanstack/react-query';
import { useMe, useTicket } from '@/components/ticket/use-ticket';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime, formatHours } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';
import AddTask from './AddTask';
import { CompleteTask, ReassignTask } from './UpdateTask';

const headClass = 'relative text-black whitespace-nowrap';
const cellClass = 'border border-border-color';

export default function TaskList() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const me = useMe();
   const { data, isPending, error } = useQuery(trpc.task.listByTicket.queryOptions({ ticketId: ticket.id }));

   return (
      <section className='@container border border-[#ecebeb] flex flex-col w-full'>
         <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between z-50'>
            Task List
            <AddTask ticket={ticket} />
         </h2>
         <div className='overflow-x-auto p-5 bg-white'>
            <Table className='border-collapse'>
               <TableHeader>
                  <TableRow className='bg-[#fafafa] border border-[#fafafa] font-medium text-sm leading-[22px]'>
                     <TableHead className={headClass}>SL #</TableHead>
                     <TableHead className={headClass}>Task Id</TableHead>
                     <TableHead className={headClass}>Description</TableHead>
                     <TableHead className={headClass}>Assigned To</TableHead>
                     <TableHead className={headClass}>Assigned By</TableHead>
                     <TableHead className={headClass}>Team</TableHead>
                     <TableHead className={headClass}>Est. Hours</TableHead>
                     <TableHead className={headClass}>Status</TableHead>
                     <TableHead className={headClass}>Created</TableHead>
                     <TableHead className={headClass}>Completed</TableHead>
                     <TableHead className={headClass}>Action</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {isPending ? (
                     <TableRow>
                        <TableCell className={cellClass} colSpan={11}>
                           <Skeleton className='h-6 w-full' />
                        </TableCell>
                     </TableRow>
                  ) : error ? (
                     <TableRow>
                        <TableCell className={`${cellClass} text-red-600`} colSpan={11}>
                           {error.message}
                        </TableCell>
                     </TableRow>
                  ) : data.length === 0 ? (
                     <TableRow>
                        <TableCell className={`${cellClass} text-center text-slate-500`} colSpan={11}>
                           No tasks yet.
                        </TableCell>
                     </TableRow>
                  ) : (
                     data.map((task, index) => {
                        const canAct =
                           task.status === 'open' &&
                           !!me &&
                           (me.id === task.assigneeId || me.role === 'admin');
                        return (
                           <TableRow key={task.id} className='font-normal text-[13px] leading-5'>
                              <TableCell className={cellClass}>{index + 1}</TableCell>
                              <TableCell className={cellClass}>#{task.id}</TableCell>
                              <TableCell className={cn(cellClass, 'min-w-56 whitespace-pre-line')}>
                                 {task.description}
                                 {task.notes ? (
                                    <span className='mt-1 block text-xs text-[#9BA5CA]'>{task.notes}</span>
                                 ) : null}
                              </TableCell>
                              <TableCell className={cellClass}>{task.assigneeName ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{task.assignedByName ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{task.teamName ?? '—'}</TableCell>
                              <TableCell className={cellClass}>{formatHours(task.estimatedHours)}</TableCell>
                              <TableCell className={cellClass}>
                                 <Badge
                                    variant='outline'
                                    className={cn(
                                       'capitalize border-transparent',
                                       task.status === 'open'
                                          ? 'bg-blue-100 text-blue-700'
                                          : 'bg-emerald-100 text-emerald-700',
                                    )}
                                 >
                                    {task.status}
                                 </Badge>
                              </TableCell>
                              <TableCell className={cn(cellClass, 'whitespace-nowrap')}>
                                 {formatDateTime(task.createdAt)}
                              </TableCell>
                              <TableCell className={cn(cellClass, 'whitespace-nowrap')}>
                                 {formatDateTime(task.completedAt)}
                              </TableCell>
                              <TableCell className={cellClass}>
                                 {canAct ? (
                                    <span className='flex items-center gap-2'>
                                       <ReassignTask task={task} />
                                       <CompleteTask task={task} />
                                    </span>
                                 ) : (
                                    <span className='text-slate-400'>—</span>
                                 )}
                              </TableCell>
                           </TableRow>
                        );
                     })
                  )}
               </TableBody>
            </Table>
         </div>
      </section>
   );
}
