'use client';

import { useMutation } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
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
      <section className='bg-white @container'>
         <form
            className='border border-[#ecebeb] border-b-4 border-b-[#0070d6]'
            onSubmit={(e) => {
               e.preventDefault();
               if (!body.trim()) return;
               addNote.mutate({ ticketId: ticket.id, body, isPrivate });
            }}
         >
            <fieldset className='border-b border-[#eaecf0] pl-[13px] pt-4 pr-4 pb-6'>
               <Label htmlFor='note-body' className='sr-only'>
                  Note
               </Label>
               <Textarea
                  id='note-body'
                  placeholder='Type in your message...'
                  className='outline-none border-none bg-white focus-visible:ring-0 focus-visible:ring-offset-0 min-h-24'
                  value={body}
                  maxLength={5000}
                  onChange={(e) => setBody(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
                  }}
               />
            </fieldset>
            <fieldset className='flex items-center justify-between px-[22px] py-[13px]'>
               <Label className='flex items-center gap-2 text-sm font-normal cursor-pointer'>
                  <Checkbox checked={isPrivate} onCheckedChange={(checked) => setIsPrivate(checked)} />
                  <Lock className='size-3.5 text-amber-700' />
                  Private (internal only)
               </Label>
               <Button
                  type='submit'
                  variant='outline'
                  className='border-[#0070d6] text-sm font-bold text-[#0070d6]'
                  disabled={addNote.isPending || !body.trim()}
               >
                  {addNote.isPending ? 'Sending…' : 'Submit'}
               </Button>
            </fieldset>
         </form>
      </section>
   );
}
