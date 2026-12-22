'use client';

import { useMutation } from '@tanstack/react-query';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTRPC } from '@/trpc/react';
import { actionButtonClass } from './styles';

export default function ReopenTicket({ ticket }: { ticket: TicketDetail }) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useState(false);
   const [reason, setReason] = useState('');

   const reopen = useMutation(
      trpc.ticket.reopen.mutationOptions({
         onSuccess: async () => {
            await invalidate();
            toast.success('Ticket reopened');
            setOpen(false);
            setReason('');
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <Dialog open={open} onOpenChange={setOpen}>
         <DialogTrigger render={<Button variant='outline' className={actionButtonClass} />}>
            <RotateCcw size={15} />
            Reopen Ticket
         </DialogTrigger>
         <DialogContent className='p-0'>
            <DialogHeader className='px-6 pt-6'>
               <DialogTitle>Reopen {ticket.refNo}</DialogTitle>
               <DialogDescription>
                  Closed {ticket.closedByName ? `by ${ticket.closedByName}` : ''}
                  {ticket.closeReason ? `: “${ticket.closeReason}”` : '.'}
               </DialogDescription>
            </DialogHeader>
            <form
               id='ticketReopenForm'
               className='flex flex-col gap-2 px-6 py-2'
               onSubmit={(e) => {
                  e.preventDefault();
                  reopen.mutate({ ticketId: ticket.id, reason });
               }}
            >
               <Label htmlFor='reopen-reason'>Reason</Label>
               <Textarea
                  id='reopen-reason'
                  required
                  placeholder='Why is this ticket being reopened?'
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
               />
            </form>
            <DialogFooter className='px-6 pb-6'>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form='ticketReopenForm' disabled={reopen.isPending}>
                  {reopen.isPending ? 'Reopening…' : 'Reopen'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
