'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2Icon, PlusIcon } from 'lucide-react';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { RiDeleteBinLine } from 'react-icons/ri';
import { toast } from 'sonner';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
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

const dash = (v: string | null) => v || <span className='text-slate-400'>—</span>;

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
         <SheetContent className='flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-[820px]'>
            <SheetTitle className='sticky top-0 z-10 bg-[#E6F1FA] px-8 py-5 font-semibold'>
               Services: {customer.name}
            </SheetTitle>
            <SheetDescription className='px-8 pt-3'>
               {customer.clientCode}:{customer.branchCode}
            </SheetDescription>

            <div className='px-8 py-4'>
               {detail.error ? (
                  <p className='text-sm text-red-600'>Failed to load services: {detail.error.message}</p>
               ) : detail.isPending ? (
                  <p className='text-sm text-slate-500'>Loading…</p>
               ) : services.length === 0 ? (
                  <p className='text-sm text-slate-500'>No services yet.</p>
               ) : (
                  <div className='overflow-x-auto rounded-md border'>
                     <Table>
                        <TableHeader>
                           <TableRow>
                              <TableHead className='bg-header-bg'>Service</TableHead>
                              <TableHead className='bg-header-bg'>Media</TableHead>
                              <TableHead className='bg-header-bg'>BTS</TableHead>
                              <TableHead className='bg-header-bg'>IP / Subnet / Gateway</TableHead>
                              <TableHead className='bg-header-bg'>Notes</TableHead>
                              <TableHead className='bg-header-bg' />
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {services.map((s) => (
                              <TableRow key={s.id}>
                                 <TableCell className='font-medium'>{s.serviceName}</TableCell>
                                 <TableCell>{dash(s.mediaName)}</TableCell>
                                 <TableCell>{dash(s.bts)}</TableCell>
                                 <TableCell className='whitespace-nowrap'>
                                    {[s.ipAddress, s.subnetMask, s.gateway].filter(Boolean).join(' / ') || (
                                       <span className='text-slate-400'>—</span>
                                    )}
                                 </TableCell>
                                 <TableCell>{dash(s.notes)}</TableCell>
                                 <TableCell>
                                    <button
                                       type='button'
                                       className='rounded border border-border-color p-1'
                                       aria-label='Remove service'
                                       onClick={() => setRemoving(s)}
                                    >
                                       <RiDeleteBinLine size={18} color='red' />
                                    </button>
                                 </TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                     </Table>
                  </div>
               )}
            </div>

            <Form {...form}>
               <form onSubmit={submit} className='border-t border-border-color px-8 py-5'>
                  <h3 className='mb-4 font-semibold'>Add service</h3>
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
                  <div className='mt-4 flex justify-end'>
                     <Button type='submit' className='bg-primary' disabled={add.isPending}>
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
