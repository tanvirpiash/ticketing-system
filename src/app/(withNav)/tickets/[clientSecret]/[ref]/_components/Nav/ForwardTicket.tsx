'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Share } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { LookupSelect } from '@/components/ticket/lookup-select';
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
import { actionButtonClass } from './styles';

export default function ForwardTicket({ ticket }: { ticket: TicketDetail }) {
   const trpc = useTRPC();
   const router = useRouter();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useState(false);
   const [teamId, setTeamId] = useState('');
   const [note, setNote] = useState('');

   const teams = useQuery({
      ...trpc.team.options.queryOptions(ticket.teamId ? { excludeId: ticket.teamId } : undefined),
      enabled: open,
   });

   const forward = useMutation(
      trpc.ticket.forward.mutationOptions({
         onSuccess: async () => {
            await invalidate('task');
            toast.success('Ticket forwarded');
            setOpen(false);
            router.push('/tickets');
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   function onOpenChange(next: boolean) {
      setOpen(next);
      if (!next) {
         setTeamId('');
         setNote('');
      }
   }

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogTrigger render={<Button variant='outline' className={actionButtonClass} />}>
            <Share size={15} />
            Forward To Other Team
         </DialogTrigger>
         <DialogContent className='p-0'>
            <DialogHeader className='px-6 pt-6'>
               <DialogTitle>Forward Ticket To Other Team</DialogTitle>
               <DialogDescription>
                  Complete all open tasks of this ticket before forwarding it to another team.
               </DialogDescription>
            </DialogHeader>
            <form
               id='ticketForwardForm'
               className='flex flex-col gap-3 px-6 py-2'
               onSubmit={(e) => {
                  e.preventDefault();
                  if (!teamId) toast.error('Choose a team');
                  else forward.mutate({ ticketId: ticket.id, teamId, note });
               }}
            >
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='forward-ref'>Ref No</Label>
                  <Input id='forward-ref' disabled value={ticket.refNo} />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='forward-from'>Forwarded By</Label>
                  <Input id='forward-from' disabled value={ticket.teamName ?? 'Unassigned'} />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='forward-to'>Forward To</Label>
                  <LookupSelect
                     id='forward-to'
                     options={teams.data}
                     value={teamId}
                     onValueChange={setTeamId}
                     placeholder={teams.isPending ? 'Loading teams…' : 'Team'}
                  />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='forward-note'>Note for the receiving team</Label>
                  <Textarea
                     id='forward-note'
                     required
                     placeholder='Why is this ticket being forwarded?'
                     value={note}
                     onChange={(e) => setNote(e.target.value)}
                  />
               </div>
            </form>
            <DialogFooter className='px-6 pb-6'>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form='ticketForwardForm' disabled={forward.isPending}>
                  {forward.isPending ? 'Forwarding…' : 'Forward'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
