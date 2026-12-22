'use client';

import { useQuery } from '@tanstack/react-query';
import { CalendarIcon, X } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { type LookupOption, LookupSelect } from '@/components/ticket/lookup-select';
import { SectionHeader } from '@/components/ticket/section';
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
            <FormItem>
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
      <section aria-labelledby='complaint-info-title'>
         <SectionHeader
            title={<span id='complaint-info-title'>Complaint Information</span>}
            description='Source, timing and classification of the complaint.'
         />
         <div className='flex flex-col gap-6 p-5'>
            <div className='grid gap-4 sm:grid-cols-2'>
               {lookup('receiveSourceId', 'Source of Complaint', sources.data)}
               <FormField
                  control={form.control}
                  name='receiveSourceInfo'
                  rules={{ maxLength: { value: 500, message: 'Max 500 characters' } }}
                  render={({ field }) => (
                     <FormItem>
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
                     <FormItem>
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
                                             'min-w-0 flex-1 justify-start gap-2 font-normal',
                                             !field.value && 'text-muted-foreground',
                                          )}
                                       />
                                    }
                                 >
                                    <CalendarIcon className='size-4 text-muted-foreground' aria-hidden />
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
               <div className='flex flex-col gap-2'>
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
            <FormField
               control={form.control}
               name='preliminaryFindings'
               render={({ field }) => (
                  <FormItem>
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
      </section>
   );
}
