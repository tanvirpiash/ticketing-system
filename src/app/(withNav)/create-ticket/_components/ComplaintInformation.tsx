'use client';

import { useQuery } from '@tanstack/react-query';
import { CalendarIcon, XIcon } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { CalendarWithTime } from '@/components/ui/calendar-with-time';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';

import type { CreateTicketValues } from './schema';
import { SelectField, toOptions } from './SelectField';
import { Section } from './Section';

export function ComplaintInformation() {
   const trpc = useTRPC();
   const form = useFormContext<CreateTicketValues>();
   const sources = useQuery(trpc.complaintSource.options.queryOptions());
   const sourceEntities = useQuery(trpc.sourceEntity.options.queryOptions());
   const manageEntities = useQuery(trpc.manageEntity.options.queryOptions());
   const categories = useQuery(trpc.incidentCategory.options.queryOptions());
   const natures = useQuery(trpc.incidentNature.options.queryOptions());
   const types = useQuery(trpc.incidentType.options.queryOptions());

   return (
      <Section title='Complaint Information' bodyClassName='p-0'>
         <div className='flex flex-col gap-4 border-b border-border-color bg-white px-5 pt-5 pb-9'>
            <div className='flex flex-wrap items-start justify-start gap-5'>
               <div className='w-[45%]'>
                  <SelectField
                     name='receiveSourceId'
                     label='Source of Complaint'
                     placeholder='Select Complaint Source'
                     options={toOptions(sources.data)}
                     isLoading={sources.isPending}
                  />
               </div>
               <div className='w-[45%]'>
                  <FormField
                     control={form.control}
                     name='receiveSourceInfo'
                     render={({ field }) => (
                        <FormItem>
                           <FormLabel>Complaint Source Info</FormLabel>
                           <FormControl>
                              <Input placeholder='Phone number, email, name...' {...field} />
                           </FormControl>
                           <FormMessage />
                        </FormItem>
                     )}
                  />
               </div>
               <div className='w-[45%]'>
                  <FormField
                     control={form.control}
                     name='incidentAt'
                     render={({ field }) => (
                        <FormItem className='flex flex-col'>
                           <FormLabel>Complain Incident Time</FormLabel>
                           <div className='flex items-center gap-1'>
                              <Popover>
                                 <FormControl>
                                    <PopoverTrigger
                                       render={
                                          <Button
                                             variant='outline'
                                             className={cn(
                                                'flex min-w-[240px] flex-1 items-center justify-start gap-2 bg-[#fbfcfd] px-3 text-xs leading-5 font-medium',
                                                !field.value && 'text-muted-foreground',
                                             )}
                                          />
                                       }
                                    >
                                       <CalendarIcon className='size-4 text-black' />
                                       {field.value ? formatDateTime(field.value) : 'Select Date & Time'}
                                    </PopoverTrigger>
                                 </FormControl>
                                 <PopoverContent className='w-auto p-0' align='start'>
                                    <CalendarWithTime
                                       selected={field.value ?? undefined}
                                       onSelect={(date) => field.onChange(date ?? null)}
                                       disabled={{ after: new Date() }}
                                    />
                                 </PopoverContent>
                              </Popover>
                              {field.value && (
                                 <Button
                                    variant='ghost'
                                    size='icon'
                                    aria-label='Clear incident time'
                                    onClick={() => field.onChange(null)}
                                 >
                                    <XIcon className='size-4' />
                                 </Button>
                              )}
                           </div>
                           <FormMessage />
                        </FormItem>
                     )}
                  />
               </div>
               <div className='w-[45%]'>
                  <FormField
                     control={form.control}
                     name='receivedAt'
                     render={({ field }) => (
                        <FormItem className='flex flex-col'>
                           <FormLabel>Complain Receive Time</FormLabel>
                           <FormControl>
                              <Input type='datetime-local' {...field} />
                           </FormControl>
                           <FormMessage />
                        </FormItem>
                     )}
                  />
               </div>
               <div className='w-[45%]'>
                  <SelectField
                     name='sourceEntityId'
                     label='Complaint Source Entity'
                     placeholder='Select Complaint Source Entity'
                     options={toOptions(sourceEntities.data)}
                     isLoading={sourceEntities.isPending}
                  />
               </div>
               <div className='w-[45%]'>
                  <SelectField
                     name='manageEntityId'
                     label='Complaint Manage Entity'
                     placeholder='Select Complaint Manage Entity'
                     options={toOptions(manageEntities.data)}
                     isLoading={manageEntities.isPending}
                  />
               </div>
            </div>
         </div>
         <div className='flex flex-col gap-4 bg-white px-5 pt-5 pb-9'>
            <div className='flex flex-wrap items-start justify-start gap-5'>
               <div className='w-[45%]'>
                  <SelectField
                     name='categoryId'
                     label='Incident Category'
                     placeholder='Select Incident Category'
                     options={toOptions(categories.data)}
                     isLoading={categories.isPending}
                  />
               </div>
               <div className='w-[45%]'>
                  <SelectField
                     name='natureId'
                     label='Incident Nature'
                     placeholder='Select Complaint Incident Nature'
                     options={toOptions(natures.data)}
                     isLoading={natures.isPending}
                  />
               </div>
               <div className='w-[45%]'>
                  <SelectField
                     name='typeId'
                     label='Incident Type'
                     placeholder='Select Complaint Incident Type'
                     options={toOptions(types.data)}
                     isLoading={types.isPending}
                  />
               </div>
               <div className='w-[calc(90%+20px)]'>
                  <FormField
                     control={form.control}
                     name='preliminaryFindings'
                     render={({ field }) => (
                        <FormItem>
                           <FormLabel>Preliminary Findings</FormLabel>
                           <FormControl>
                              <Textarea placeholder='Type Preliminary Findings Here.' {...field} />
                           </FormControl>
                           <FormMessage />
                        </FormItem>
                     )}
                  />
               </div>
            </div>
         </div>
      </Section>
   );
}
