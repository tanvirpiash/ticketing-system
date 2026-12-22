'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FilePlusIcon, Loader2Icon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { ticketUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

import { Attachments } from './Attachments';
import { ComplaintInformation } from './ComplaintInformation';
import { Description } from './Description';
import { Details } from './Details';
import { PrivateNote, PublicNote } from './Notes';
import { type CreateTicketValues, createTicketSchema, toDateTimeLocal } from './schema';
import { ServiceInformation } from './ServiceInformation';
import type { CustomerDetails } from './types';

type CreateTicketFormProps = {
   customer: CustomerDetails;
   /** Pre-selected team (the user's own team). */
   defaultTeamId: number | null;
};

export function CreateTicketForm({ customer, defaultTeamId }: CreateTicketFormProps) {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const router = useRouter();

   const [now] = useState(() => toDateTimeLocal(new Date()));
   const form = useForm<CreateTicketValues>({
      resolver: zodResolver(createTicketSchema),
      defaultValues: {
         receiveSourceId: '',
         receiveSourceInfo: '',
         receivedAt: now,
         incidentAt: null,
         sourceEntityId: '',
         manageEntityId: '',
         categoryId: '',
         natureId: '',
         typeId: '',
         severityId: '',
         teamId: defaultTeamId ? String(defaultTeamId) : '',
         description: '',
         preliminaryFindings: '',
         publicNote: '',
         privateNote: '',
         sendNotification: false,
         sendEmail: false,
      },
   });

   const create = useMutation(
      trpc.ticket.create.mutationOptions({
         onSuccess: async (ticket) => {
            toast.success(`Ticket ${ticket.refNo} created`);
            await Promise.all([
               qc.invalidateQueries({ queryKey: trpc.ticket.pathKey() }),
               qc.invalidateQueries({ queryKey: trpc.dashboard.pathKey() }),
            ]);
            router.push(`${ticketUrl(ticket, 'files')}?isModalOpen=true`);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   function onSubmit(values: CreateTicketValues) {
      create.mutate({
         customerId: customer.id,
         receiveSourceId: values.receiveSourceId,
         receiveSourceInfo: values.receiveSourceInfo,
         receivedAt: new Date(values.receivedAt),
         incidentAt: values.incidentAt,
         sourceEntityId: values.sourceEntityId,
         manageEntityId: values.manageEntityId,
         categoryId: values.categoryId,
         natureId: values.natureId,
         typeId: values.typeId,
         severityId: values.severityId,
         teamId: values.teamId,
         description: values.description,
         preliminaryFindings: values.preliminaryFindings,
         publicNote: values.publicNote,
         privateNote: values.privateNote,
         sendNotification: values.sendNotification,
         sendEmail: values.sendEmail,
      });
   }

   return (
      <Form {...form}>
         <form
            onSubmit={form.handleSubmit(onSubmit, () => toast.error('Please fix the highlighted fields.'))}
            id='createTicketForm'
            className='flex flex-col gap-4 bg-white p-8'
            noValidate
         >
            <ServiceInformation services={customer.services} />
            <ComplaintInformation />
            <Description />
            <PublicNote />
            <PrivateNote />
            <Details />
            <Attachments />
            <div className='sticky bottom-[-10px] flex items-center justify-end gap-5 border-t border-border-color bg-white p-5'>
               <Button
                  type='submit'
                  disabled={create.isPending}
                  className='flex h-auto items-center justify-center gap-2 rounded-md bg-[#0077cc] px-4 py-3 text-sm leading-6 font-semibold text-white'
               >
                  {create.isPending ? <Loader2Icon className='animate-spin' /> : <FilePlusIcon />}
                  Create
               </Button>
               <Button
                  variant='secondary'
                  nativeButton={false}
                  render={<Link href='/' />}
                  className='h-auto rounded-md bg-[#DFE5EF] px-4 py-3 text-black'
               >
                  Cancel
               </Button>
            </div>
         </form>
      </Form>
   );
}
