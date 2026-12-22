'use client';

import { useQuery } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import { EmptyState, SectionHeader } from '@/components/ticket/section';
import { useMe, useTicket } from '@/components/ticket/use-ticket';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime, formatHours } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';
import AddTask from './AddTask';
import { CompleteTask, ReassignTask } from './UpdateTask';

const COLS = 11;

export default function TaskList() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const me = useMe();
   const { data, isPending, error } = useQuery(trpc.task.listByTicket.queryOptions({ ticketId: ticket.id }));

   return (
      <section aria-labelledby='task-list-title'>
         <SectionHeader
            title={<span id='task-list-title'>Task List</span>}
            description='Work assigned to team members on this ticket.'
            actions={<AddTask ticket={ticket} />}
         />
         {!isPending && !error && data.length === 0 ? (
            <EmptyState
               icon={ListChecks}
               title='No tasks yet'
               hint='Assign a task to a team member to start working on this ticket.'
            />
         ) : (
            <div className='overflow-x-auto'>
               <Table>
                  <TableHeader>
                     <TableRow>
                        <TableHead className='w-12 pl-5'>SL #</TableHead>
                        <TableHead>Task Id</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Assigned By</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Est. Hours</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Completed</TableHead>
                        <TableHead className='pr-5'>Action</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {isPending ? (
                        <TableRow>
                           <TableCell className='px-5' colSpan={COLS}>
                              <Skeleton className='h-6 w-full' />
                           </TableCell>
                        </TableRow>
                     ) : error ? (
                        <TableRow>
                           <TableCell className='px-5 text-destructive' colSpan={COLS}>
                              {error.message}
                           </TableCell>
                        </TableRow>
                     ) : (
                        data.map((task, index) => {
                           const canAct =
                              task.status === 'open' &&
                              !!me &&
                              (me.id === task.assigneeId || me.role === 'admin');
                           return (
                              <TableRow key={task.id}>
                                 <TableCell className='pl-5 text-muted-foreground tabular-nums'>
                                    {index + 1}
                                 </TableCell>
                                 <TableCell className='font-mono text-xs text-muted-foreground'>
                                    #{task.id}
                                 </TableCell>
                                 <TableCell className='min-w-56 whitespace-pre-line'>
                                    <span className='font-medium text-foreground'>{task.description}</span>
                                    {task.notes ? (
                                       <span className='mt-1 block text-xs text-muted-foreground'>
                                          {task.notes}
                                       </span>
                                    ) : null}
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap'>
                                    {task.assigneeName ?? '—'}
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap'>
                                    {task.assignedByName ?? '—'}
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap'>{task.teamName ?? '—'}</TableCell>
                                 <TableCell className='tabular-nums'>
                                    {formatHours(task.estimatedHours)}
                                 </TableCell>
                                 <TableCell>
                                    <Badge
                                       variant='outline'
                                       className={cn(
                                          'border-transparent capitalize',
                                          task.status === 'open'
                                             ? 'bg-primary/10 text-primary'
                                             : 'bg-success/10 text-success',
                                       )}
                                    >
                                       {task.status}
                                    </Badge>
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap text-muted-foreground'>
                                    {formatDateTime(task.createdAt)}
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap text-muted-foreground'>
                                    {formatDateTime(task.completedAt)}
                                 </TableCell>
                                 <TableCell className='pr-5'>
                                    {canAct ? (
                                       <span className='flex items-center gap-2'>
                                          <ReassignTask task={task} />
                                          <CompleteTask task={task} />
                                       </span>
                                    ) : (
                                       <span className='text-muted-foreground'>—</span>
                                    )}
                                 </TableCell>
                              </TableRow>
                           );
                        })
                     )}
                  </TableBody>
               </Table>
            </div>
         )}
      </section>
   );
}
