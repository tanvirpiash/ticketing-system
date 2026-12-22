'use client';

import { useQuery } from '@tanstack/react-query';
import { CalendarIcon, X } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { type LookupOption, LookupSelect } from '@/components/ticket/lookup-select';
import type { TicketDetail } from '@/components/ticket/use-ticket';
import { Button } from '@/components/ui/button';
import { CalendarWithTime } from '@/components/ui/calendar-with-time';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';
import type { idFields, TicketFormValues } from '../form-values';

type Props = { form: UseFormReturn<TicketFormValues>; ticket: TicketDetail; disabled: boolean };

function LookupField({
   form,
   name,
   label,
   options,
   disabled,
}: {
   form: UseFormReturn<TicketFormValues>;
   name: (typeof idFields)[number];
   label: string;
   options: readonly LookupOption[] | undefined;
   disabled: boolean;
}) {
   return (
      <FormField
         control={form.control}
         name={name}
         render={({ field }) => (
            <FormItem className='w-[45%]'>
               <FormLabel>{label}</FormLabel>
               <FormControl>
                  <LookupSelect
                     options={options}
                     value={field.value}
                     onValueChange={field.onChange}
                     placeholder={`Select ${label}`}
                     disabled={disabled}
                     clearable
                  />
               </FormControl>
               <FormMessage />
            </FormItem>
         )}
      />
   );
}

export default function ComplaintInformation({ form, ticket, disabled }: Props) {
   const trpc = useTRPC();
   const sources = useQuery(trpc.complaintSource.options.queryOptions());
   const sourceEntities = useQuery(trpc.sourceEntity.options.queryOptions());
   const manageEntities = useQuery(trpc.manageEntity.options.queryOptions());
   const categories = useQuery(trpc.incidentCategory.options.queryOptions());
   const natures = useQuery(trpc.incidentNature.options.queryOptions());
   const types = useQuery(trpc.incidentType.options.queryOptions());
   const severities = useQuery(trpc.incidentSeverity.options.queryOptions());

   const lookup = (
      name: (typeof idFields)[number],
      label: string,
      options: readonly LookupOption[] | undefined,
   ) => <LookupField form={form} name={name} label={label} options={options} disabled={disabled} />;

   return (
      <fieldset className='border border-[#ecebeb] flex flex-col w-full'>
         <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between'>
            Complaint Information
         </h2>
         <div className='pt-5 px-5 pb-9 bg-white border-b border-border-color flex flex-col gap-4'>
            <div className='flex items-start justify-start gap-5 flex-wrap'>
               {lookup('receiveSourceId', 'Source of Complaint', sources.data)}
               <FormField
                  control={form.control}
                  name='receiveSourceInfo'
                  rules={{ maxLength: { value: 500, message: 'Max 500 characters' } }}
                  render={({ field }) => (
                     <FormItem className='w-[45%]'>
                        <FormLabel>Complaint Source Info</FormLabel>
                        <FormControl>
                           <Input placeholder='Phone number, email, person…' disabled={disabled} {...field} />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='incidentAt'
                  render={({ field }) => (
                     <FormItem className='w-[45%]'>
                        <FormLabel>Complain Incident Time</FormLabel>
                        <div className='flex items-center gap-1'>
                           <Popover>
                              <FormControl>
                                 <PopoverTrigger
                                    disabled={disabled}
                                    render={
                                       <Button
                                          variant='outline'
                                          className={cn(
                                             'h-10 flex-1 justify-start gap-2 bg-[#fbfcfd] text-xs font-medium',
                                             !field.value && 'text-slate-500',
                                          )}
                                       />
                                    }
                                 >
                                    <CalendarIcon className='size-4' />
                                    {field.value ? formatDateTime(field.value) : 'Select Date & Time'}
                                 </PopoverTrigger>
                              </FormControl>
                              <PopoverContent className='w-auto p-0' align='start'>
                                 <CalendarWithTime
                                    selected={field.value ?? undefined}
                                    onSelect={(d) => field.onChange(d ?? null)}
                                    disabled={{ after: new Date() }}
                                    defaultMonth={field.value ?? undefined}
                                 />
                              </PopoverContent>
                           </Popover>
                           {field.value && !disabled ? (
                              <Button
                                 variant='ghost'
                                 size='icon'
                                 aria-label='Clear incident time'
                                 onClick={() => field.onChange(null)}
                              >
                                 <X className='size-4' />
                              </Button>
                           ) : null}
                        </div>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <div className='w-[45%] flex flex-col gap-2'>
                  <Label htmlFor='receivedAt'>Complain Receive Time</Label>
                  <Input id='receivedAt' disabled value={formatDateTime(ticket.receivedAt)} />
               </div>
               {lookup('sourceEntityId', 'Complaint Source Entity', sourceEntities.data)}
               {lookup('manageEntityId', 'Complaint Manage Entity', manageEntities.data)}
               {lookup('categoryId', 'Incident Category', categories.data)}
               {lookup('natureId', 'Incident Nature', natures.data)}
               {lookup('typeId', 'Incident Type', types.data)}
               {lookup('severityId', 'Incident Severity', severities.data)}
            </div>
         </div>
         <div className='px-5 pt-5 pb-9 bg-white flex flex-col gap-4'>
            <FormField
               control={form.control}
               name='preliminaryFindings'
               render={({ field }) => (
                  <FormItem className='w-[calc(90%+20px)]'>
                     <FormLabel>Preliminary Findings</FormLabel>
                     <FormControl>
                        <Textarea
                           placeholder='Type Preliminary Findings Here.'
                           disabled={disabled}
                           {...field}
                        />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
         </div>
      </fieldset>
   );
}
