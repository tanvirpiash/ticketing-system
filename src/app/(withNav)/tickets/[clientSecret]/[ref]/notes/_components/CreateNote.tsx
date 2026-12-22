'use client';

import { useMutation } from '@tanstack/react-query';
import { Lock, Send } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useInvalidateTicket, useTicket } from '@/components/ticket/use-ticket';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTRPC } from '@/trpc/react';

export default function CreateNote() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const invalidate = useInvalidateTicket();
   const [body, setBody] = useState('');
   const [isPrivate, setIsPrivate] = useState(false);

   const addNote = useMutation(
      trpc.ticket.addNote.mutationOptions({
         onSuccess: async () => {
            await invalidate();
            toast.success(isPrivate ? 'Private note added' : 'Note added');
            setBody('');
            setIsPrivate(false);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <section aria-label='Add a note'>
         <form
            className='overflow-hidden rounded-xl border bg-card transition-shadow focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20'
            onSubmit={(e) => {
               e.preventDefault();
               if (!body.trim()) return;
               addNote.mutate({ ticketId: ticket.id, body, isPrivate });
            }}
         >
            <Label htmlFor='note-body' className='sr-only'>
               Note
            </Label>
            <Textarea
               id='note-body'
               placeholder='Type in your message...'
               className='min-h-24 resize-y rounded-none border-0 bg-transparent px-4 py-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0'
               value={body}
               maxLength={5000}
               onChange={(e) => setBody(e.target.value)}
               onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
               }}
            />
            <div className='flex flex-wrap items-center justify-between gap-3 border-t bg-muted/40 px-4 py-2.5'>
               <Label className='flex cursor-pointer items-center gap-2 font-normal'>
                  <Checkbox checked={isPrivate} onCheckedChange={(checked) => setIsPrivate(checked)} />
                  <Lock className='size-3.5 text-warning' aria-hidden />
                  Private (internal only)
               </Label>
               <div className='flex items-center gap-3'>
                  <span className='hidden text-xs text-muted-foreground sm:inline'>Ctrl + Enter to send</span>
                  <Button type='submit' size='sm' disabled={addNote.isPending || !body.trim()}>
                     <Send className='size-3.5' aria-hidden />
                     {addNote.isPending ? 'Sending…' : 'Submit'}
                  </Button>
               </div>
            </div>
         </form>
      </section>
   );
}
