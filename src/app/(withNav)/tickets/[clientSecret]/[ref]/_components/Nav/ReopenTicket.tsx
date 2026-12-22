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
         <DialogTrigger render={<Button variant='outline' size='sm' />}>
            <RotateCcw className='size-4' />
            Reopen Ticket
         </DialogTrigger>
         <DialogContent>
            <DialogHeader>
               <DialogTitle>Reopen {ticket.refNo}</DialogTitle>
               <DialogDescription>
                  Closed {ticket.closedByName ? `by ${ticket.closedByName}` : ''}
                  {ticket.closeReason ? `: “${ticket.closeReason}”` : '.'}
               </DialogDescription>
            </DialogHeader>
            <form
               id='ticketReopenForm'
               className='flex flex-col gap-2'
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
            <DialogFooter>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form='ticketReopenForm' disabled={reopen.isPending}>
                  {reopen.isPending ? 'Reopening…' : 'Reopen'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
