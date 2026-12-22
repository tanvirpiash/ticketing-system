'use client';

import { useMutation } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useInvalidateTicket, useTicket } from '@/components/ticket/use-ticket';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { formatDateTime } from '@/lib/format';
import { useTRPC } from '@/trpc/react';
import ComplaintInformation from './ComplaintInformation';
import Description from './Description';
import { diffValues, type TicketFormValues, toFormValues } from './form-values';

export default function UpdateForm() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const invalidate = useInvalidateTicket();
   const readOnly = ticket.status === 'closed';

   const initial = useMemo(() => toFormValues(ticket), [ticket]);
   // `values` keeps the form in sync with the saved ticket (e.g. after a sidebar quick-edit).
   const form = useForm<TicketFormValues>({ values: initial, resetOptions: { keepDirtyValues: true } });

   const update = useMutation(
      trpc.ticket.update.mutationOptions({
         onSuccess: async (res) => {
            await invalidate();
            // Saved values become the new baseline (the refetched ticket matches them).
            form.reset(form.getValues());
            toast.success(res.changed.length ? `Updated ${res.changed.join(', ')}` : 'Nothing changed');
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   function onSubmit(values: TicketFormValues) {
      const patch = diffValues(initial, values);
      if (Object.keys(patch).length === 0) {
         toast.info('No changes to save');
         return;
      }
      update.mutate({ id: ticket.id, ...patch });
   }

   return (
      <Form {...form}>
         <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col'>
            {readOnly ? (
               <p className='flex items-center gap-2 border-b border-[#ecebeb] bg-slate-50 px-5 py-3 text-xs text-[#666F82]'>
                  <Lock className='size-3.5' />
                  Closed {formatDateTime(ticket.closedAt)}
                  {ticket.closedByName ? ` by ${ticket.closedByName}` : ''} — reopen the ticket to edit it.
               </p>
            ) : null}
            <ComplaintInformation form={form} ticket={ticket} disabled={readOnly} />
            <Description form={form} disabled={readOnly} />
            {readOnly ? null : (
               <div className='sticky bottom-0 flex items-center justify-end gap-3 border-t border-[#ecebeb] bg-white px-5 py-3'>
                  <Button
                     variant='outline'
                     disabled={!form.formState.isDirty || update.isPending}
                     onClick={() => form.reset(initial)}
                  >
                     Reset
                  </Button>
                  <Button
                     type='submit'
                     className='bg-[#0077cc] text-white hover:bg-[#0077cc]/90'
                     disabled={!form.formState.isDirty || update.isPending}
                  >
                     {update.isPending ? 'Saving…' : 'Save Changes'}
                  </Button>
               </div>
            )}
         </form>
      </Form>
   );
}
