'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CircleCheck, UserRoundCog } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { LookupSelect } from '@/components/ticket/lookup-select';
import { useInvalidateTicket } from '@/components/ticket/use-ticket';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogClose,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

type Task = RouterOutputs['task']['listByTicket'][number];

const rowButton = 'h-7 px-2 text-xs';

/** Hand the task to another member of the same team (assignee or admin only). */
export function ReassignTask({ task }: { task: Task }) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useState(false);
   const [assigneeId, setAssigneeId] = useState('');
   const [note, setNote] = useState('');

   const members = useQuery({
      ...trpc.teamMember.options.queryOptions({ teamId: task.teamId ?? 0 }),
      enabled: open && !!task.teamId,
      select: (rows) => rows.filter((m) => m.id !== task.assigneeId),
   });

   const reassign = useMutation(
      trpc.task.reassign.mutationOptions({
         onSuccess: async () => {
            await invalidate('task');
            toast.success('Task reassigned');
            setOpen(false);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <Dialog
         open={open}
         onOpenChange={(next) => {
            setOpen(next);
            if (next) {
               setAssigneeId('');
               setNote('');
            }
         }}
      >
         <DialogTrigger render={<Button variant='outline' size='sm' className={rowButton} />}>
            <UserRoundCog className='size-3.5' /> Reassign
         </DialogTrigger>
         <DialogContent className='sm:max-w-md'>
            <DialogHeader>
               <DialogTitle>Reassign Task #{task.id}</DialogTitle>
               <DialogDescription>
                  Currently assigned to {task.assigneeName ?? 'nobody'}. Pick another member of{' '}
                  {task.teamName ?? 'the team'}.
               </DialogDescription>
            </DialogHeader>
            <form
               id={`reassignTask-${task.id}`}
               className='flex flex-col gap-4'
               onSubmit={(e) => {
                  e.preventDefault();
                  if (!assigneeId) {
                     toast.error('Choose a team member');
                     return;
                  }
                  reassign.mutate({ taskId: task.id, assigneeId, note });
               }}
            >
               <div className='flex flex-col gap-2'>
                  <Label htmlFor={`reassign-member-${task.id}`}>New Assignee</Label>
                  <LookupSelect
                     id={`reassign-member-${task.id}`}
                     options={members.data}
                     value={assigneeId}
                     onValueChange={setAssigneeId}
                     placeholder={members.isPending ? 'Loading members…' : 'Select Team Member'}
                  />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor={`reassign-note-${task.id}`}>Note</Label>
                  <Textarea
                     id={`reassign-note-${task.id}`}
                     placeholder='Context for the new assignee (optional)'
                     value={note}
                     onChange={(e) => setNote(e.target.value)}
                  />
               </div>
            </form>
            <DialogFooter>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form={`reassignTask-${task.id}`} disabled={reassign.isPending}>
                  {reassign.isPending ? 'Reassigning…' : 'Reassign'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}

/** Mark the task completed with an optional note (assignee or admin only). */
export function CompleteTask({ task }: { task: Task }) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useState(false);
   const [note, setNote] = useState('');

   const complete = useMutation(
      trpc.task.complete.mutationOptions({
         onSuccess: async () => {
            await invalidate('task');
            toast.success(`Task #${task.id} completed`);
            setOpen(false);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <Dialog
         open={open}
         onOpenChange={(next) => {
            setOpen(next);
            if (next) setNote('');
         }}
      >
         <DialogTrigger
            render={
               <Button
                  variant='outline'
                  size='sm'
                  className={`${rowButton} border-emerald-300 text-emerald-700 hover:bg-emerald-50`}
               />
            }
         >
            <CircleCheck className='size-3.5' /> Complete
         </DialogTrigger>
         <DialogContent className='sm:max-w-md'>
            <DialogHeader>
               <DialogTitle>Complete Task #{task.id}</DialogTitle>
               <DialogDescription className='whitespace-pre-line'>{task.description}</DialogDescription>
            </DialogHeader>
            <form
               id={`completeTask-${task.id}`}
               className='flex flex-col gap-2'
               onSubmit={(e) => {
                  e.preventDefault();
                  complete.mutate({ taskId: task.id, note });
               }}
            >
               <Label htmlFor={`complete-note-${task.id}`}>Completion Note</Label>
               <Textarea
                  id={`complete-note-${task.id}`}
                  placeholder='What was done? (optional)'
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
               />
            </form>
            <DialogFooter>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form={`completeTask-${task.id}`} disabled={complete.isPending}>
                  {complete.isPending ? 'Saving…' : 'Mark Completed'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
