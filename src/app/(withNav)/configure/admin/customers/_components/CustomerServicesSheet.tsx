'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2Icon, PlusIcon, ServerIcon, Trash2Icon } from 'lucide-react';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { RowActionButton } from '@/components/admin/row-action-button';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

type Customer = RouterOutputs['customer']['list'][number];
type Service = RouterOutputs['customer']['byCode']['services'][number];

const serviceSchema = z.object({
   serviceName: z.string().trim().min(1, 'Service name is required'),
   mediaName: z.string(),
   bts: z.string(),
   ipAddress: z.string(),
   subnetMask: z.string(),
   gateway: z.string(),
   notes: z.string(),
});
type ServiceValues = z.infer<typeof serviceSchema>;

const emptyService: ServiceValues = {
   serviceName: '',
   mediaName: '',
   bts: '',
   ipAddress: '',
   subnetMask: '',
   gateway: '',
   notes: '',
};

const serviceFields: { name: keyof ServiceValues; label: string; placeholder?: string }[] = [
   { name: 'serviceName', label: 'Service name', placeholder: 'e.g. Internet 50 Mbps' },
   { name: 'mediaName', label: 'Media' },
   { name: 'bts', label: 'BTS' },
   { name: 'ipAddress', label: 'IP address' },
   { name: 'subnetMask', label: 'Subnet mask' },
   { name: 'gateway', label: 'Gateway' },
   { name: 'notes', label: 'Notes' },
];

const dash = (v: string | null) => v || <span className='text-muted-foreground'>—</span>;

type Props = {
   customer: Customer;
   open: boolean;
   onOpenChange: (open: boolean) => void;
};

/** Lists a customer's services with add / remove (admin only on the server). */
export function CustomerServicesSheet({ customer, open, onOpenChange }: Props) {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const detail = useQuery({
      ...trpc.customer.byCode.queryOptions({
         clientCode: customer.clientCode,
         branchCode: customer.branchCode,
      }),
      enabled: open,
   });
   const invalidate = () => qc.invalidateQueries({ queryKey: trpc.customer.byCode.pathKey() });

   const form = useForm<ServiceValues>({ resolver: zodResolver(serviceSchema), defaultValues: emptyService });

   const add = useMutation(
      trpc.customer.addService.mutationOptions({
         onSuccess: async () => {
            await invalidate();
            toast.success('Service added');
            form.reset(emptyService);
         },
         onError: (err) => toast.error(err.message),
      }),
   );
   const [removing, setRemoving] = React.useState<Service | null>(null);
   const remove = useMutation(
      trpc.customer.removeService.mutationOptions({
         onSuccess: async () => {
            await invalidate();
            toast.success('Service removed');
            setRemoving(null);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   const submit = form.handleSubmit((values) => add.mutate({ customerId: customer.id, ...values }));

   const services = detail.data?.services ?? [];

   return (
      <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
         <SheetContent
            showCloseButton
            className='flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-3xl'
         >
            <SheetHeader className='sticky top-0 z-10 gap-1 space-y-0 border-b border-border bg-card px-6 py-5 pr-12 text-left'>
               <SheetTitle className='text-base font-semibold text-foreground'>
                  Services: {customer.name}
               </SheetTitle>
               <SheetDescription className='font-mono text-xs'>
                  {customer.clientCode}:{customer.branchCode}
               </SheetDescription>
            </SheetHeader>

            <section className='flex flex-col gap-3 px-6 py-5'>
               <h3 className='text-sm font-semibold text-foreground'>Current services</h3>
               {detail.error ? (
                  <p className='rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive'>
                     Failed to load services: {detail.error.message}
                  </p>
               ) : detail.isPending ? (
                  <div className='flex items-center gap-2 py-6 text-sm text-muted-foreground'>
                     <Loader2Icon className='size-4 animate-spin' />
                     Loading…
                  </div>
               ) : services.length === 0 ? (
                  <div className='flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center'>
                     <span className='flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'>
                        <ServerIcon className='size-5' />
                     </span>
                     <p className='text-sm font-medium text-foreground'>No services yet</p>
                     <p className='text-sm text-muted-foreground'>
                        Add the first service with the form below.
                     </p>
                  </div>
               ) : (
                  <div className='overflow-x-auto rounded-lg border border-border'>
                     <Table>
                        <TableHeader>
                           <TableRow>
                              <TableHead>Service</TableHead>
                              <TableHead>Media</TableHead>
                              <TableHead>BTS</TableHead>
                              <TableHead>IP / Subnet / Gateway</TableHead>
                              <TableHead>Notes</TableHead>
                              <TableHead>
                                 <span className='sr-only'>Actions</span>
                              </TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {services.map((s) => (
                              <TableRow key={s.id}>
                                 <TableCell className='font-medium'>{s.serviceName}</TableCell>
                                 <TableCell>{dash(s.mediaName)}</TableCell>
                                 <TableCell>{dash(s.bts)}</TableCell>
                                 <TableCell className='font-mono text-xs whitespace-nowrap'>
                                    {[s.ipAddress, s.subnetMask, s.gateway].filter(Boolean).join(' / ') || (
                                       <span className='text-muted-foreground'>—</span>
                                    )}
                                 </TableCell>
                                 <TableCell>{dash(s.notes)}</TableCell>
                                 <TableCell className='text-right'>
                                    <RowActionButton
                                       label='Remove service'
                                       tone='danger'
                                       onClick={() => setRemoving(s)}
                                    >
                                       <Trash2Icon />
                                    </RowActionButton>
                                 </TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                     </Table>
                  </div>
               )}
            </section>

            <Form {...form}>
               <form onSubmit={submit} className='border-t border-border px-6 py-5'>
                  <div className='mb-4'>
                     <h3 className='text-sm font-semibold text-foreground'>Add service</h3>
                     <p className='text-xs text-muted-foreground'>Only the service name is required.</p>
                  </div>
                  <fieldset className='grid grid-cols-1 gap-4 sm:grid-cols-2' disabled={add.isPending}>
                     {serviceFields.map((f) => (
                        <FormField
                           key={f.name}
                           control={form.control}
                           name={f.name}
                           render={({ field }) => (
                              <FormItem>
                                 <FormLabel>{f.label}</FormLabel>
                                 <FormControl>
                                    <Input {...field} placeholder={f.placeholder} />
                                 </FormControl>
                                 <FormMessage />
                              </FormItem>
                           )}
                        />
                     ))}
                  </fieldset>
                  <div className='mt-5 flex justify-end'>
                     <Button type='submit' disabled={add.isPending}>
                        {add.isPending ? (
                           <Loader2Icon className='size-4 animate-spin' />
                        ) : (
                           <PlusIcon className='size-4' />
                        )}
                        Add service
                     </Button>
                  </div>
               </form>
            </Form>

            <ConfirmDialog
               open={removing !== null}
               onOpenChange={(next) => {
                  if (!next) setRemoving(null);
               }}
               title='Remove service?'
               description={removing ? `"${removing.serviceName}" will be removed from this customer.` : null}
               confirmLabel='Remove'
               destructive
               pending={remove.isPending}
               onConfirm={() => {
                  if (removing) remove.mutate({ id: removing.id });
               }}
            />
         </SheetContent>
      </Sheet>
   );
}
