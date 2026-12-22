'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { LookupSelect } from '@/components/ticket/lookup-select';
import { useModalParam } from '@/components/ticket/use-modal-param';
import { type TicketDetail, useInvalidateTicket } from '@/components/ticket/use-ticket';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTRPC } from '@/trpc/react';

const taskButtonClass =
   'h-auto text-xs font-medium py-1 px-2 border-2 border-[#005EC4] text-[#005EC4] rounded-md bg-white hover:bg-slate-100 hover:text-slate-900 hover:border-slate-900';

const empty = { assigneeId: '', description: '', estimatedHours: '', notes: '' };

export default function AddTask({ ticket }: { ticket: TicketDetail }) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useModalParam();
   const [values, setValues] = useState(empty);
   const disabled = ticket.status !== 'open' || !ticket.teamId;

   const members = useQuery({
      ...trpc.teamMember.options.queryOptions({ teamId: ticket.teamId ?? 0 }),
      enabled: open && !!ticket.teamId,
   });

   const create = useMutation(
      trpc.task.create.mutationOptions({
         onSuccess: async () => {
            await invalidate('task');
            toast.success('Task assigned');
            setValues(empty);
            setOpen(false);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   const set = (key: keyof typeof empty) => (value: string) => setValues((v) => ({ ...v, [key]: value }));

   return (
      <Dialog open={open && !disabled} onOpenChange={setOpen}>
         <DialogTrigger
            disabled={disabled}
            title={
               ticket.status !== 'open'
                  ? 'The ticket is closed'
                  : !ticket.teamId
                    ? 'Assign the ticket to a team first'
                    : undefined
            }
            render={<Button variant='outline' className={taskButtonClass} />}
         >
            <Plus className='size-3.5' /> Add Task
         </DialogTrigger>
         <DialogContent className='sm:max-w-lg'>
            <DialogHeader>
               <DialogTitle>New Task</DialogTitle>
               <DialogDescription>
                  Assign work on {ticket.refNo} to a member of {ticket.teamName ?? 'the team'}.
               </DialogDescription>
            </DialogHeader>
            <form
               id='addTaskForm'
               className='flex flex-col gap-4'
               onSubmit={(e) => {
                  e.preventDefault();
                  if (!values.assigneeId) {
                     toast.error('Choose a team member');
                     return;
                  }
                  create.mutate({
                     ticketId: ticket.id,
                     assigneeId: values.assigneeId,
                     description: values.description,
                     estimatedHours: values.estimatedHours === '' ? null : values.estimatedHours,
                     notes: values.notes,
                  });
               }}
            >
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='task-assignee'>Assign To</Label>
                  <LookupSelect
                     id='task-assignee'
                     options={members.data}
                     value={values.assigneeId}
                     onValueChange={set('assigneeId')}
                     placeholder={members.isPending ? 'Loading members…' : 'Select Team Member'}
                  />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='task-description'>Task Description</Label>
                  <Textarea
                     id='task-description'
                     required
                     maxLength={2000}
                     placeholder='What needs to be done?'
                     value={values.description}
                     onChange={(e) => set('description')(e.target.value)}
                  />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='task-hours'>Estimated Hours</Label>
                  <Input
                     id='task-hours'
                     type='number'
                     min={0.25}
                     step={0.25}
                     placeholder='e.g. 2'
                     value={values.estimatedHours}
                     onChange={(e) => set('estimatedHours')(e.target.value)}
                  />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='task-notes'>Notes</Label>
                  <Textarea
                     id='task-notes'
                     placeholder='Optional notes for the assignee'
                     value={values.notes}
                     onChange={(e) => set('notes')(e.target.value)}
                  />
               </div>
            </form>
            <DialogFooter>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form='addTaskForm' disabled={create.isPending}>
                  {create.isPending ? 'Assigning…' : 'Assign Task'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
