'use client';

import { useMutation } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTRPC } from '@/trpc/react';
import { actionButtonClass } from './styles';

export default function CloseTicket({ ticket }: { ticket: TicketDetail }) {
   const trpc = useTRPC();
   const router = useRouter();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useState(false);
   const [reason, setReason] = useState('');

   const close = useMutation(
      trpc.ticket.close.mutationOptions({
         onSuccess: async () => {
            await invalidate();
            toast.success('Ticket closed');
            setOpen(false);
            router.push('/tickets');
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <Dialog
         open={open}
         onOpenChange={(next) => {
            setOpen(next);
            if (!next) setReason('');
         }}
      >
         <DialogTrigger render={<Button variant='outline' className={actionButtonClass} />}>
            <CircleCheck size={15} />
            Close Ticket
         </DialogTrigger>
         <DialogContent className='p-0'>
            <DialogHeader className='px-6 pt-6'>
               <DialogTitle>Close Ticket</DialogTitle>
               <DialogDescription>
                  Complete all tasks of the ticket before closing it.
                  {ticket.openTaskCount > 0
                     ? ` This ticket still has ${ticket.openTaskCount} open task(s).`
                     : ''}
               </DialogDescription>
            </DialogHeader>
            <form
               id='ticketCloseForm'
               className='flex flex-col gap-3 px-6 py-2'
               onSubmit={(e) => {
                  e.preventDefault();
                  close.mutate({ ticketId: ticket.id, reason });
               }}
            >
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='close-ref'>Ref No</Label>
                  <Input id='close-ref' disabled value={ticket.refNo} />
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='close-reason'>Reason/Description</Label>
                  <Textarea
                     id='close-reason'
                     required
                     placeholder='How was the issue resolved?'
                     value={reason}
                     onChange={(e) => setReason(e.target.value)}
                  />
               </div>
            </form>
            <DialogFooter className='px-6 pb-6'>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button type='submit' form='ticketCloseForm' disabled={close.isPending}>
                  {close.isPending ? 'Closing…' : 'Close Ticket'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
