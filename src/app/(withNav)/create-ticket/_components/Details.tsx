'use client';

import { useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';

import { Checkbox } from '@/components/ui/checkbox';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useTRPC } from '@/trpc/react';

import type { CreateTicketValues } from './schema';
import { Section } from './Section';
import { SelectField, toOptions } from './SelectField';

const checkboxes = [
   { name: 'sendNotification', label: 'Send Notification' },
   { name: 'sendEmail', label: 'Send Email' },
] as const;

export function Details() {
   const trpc = useTRPC();
   const form = useFormContext<CreateTicketValues>();
   const severities = useQuery(trpc.incidentSeverity.options.queryOptions());
   const teams = useQuery(trpc.team.options.queryOptions());

   const severityOptions = severities.data?.map((s) => ({
      value: String(s.id),
      label: (
         <span>
            {s.name} <span className='text-xs text-muted-foreground capitalize'>({s.level})</span>
         </span>
      ),
   }));

   return (
      <Section title='Details' bodyClassName='flex flex-col gap-6'>
         <div className='grid gap-4 sm:grid-cols-2'>
            <div>
               <SelectField
                  name='severityId'
                  label='Incident Severity'
                  placeholder='Select Complaint Incident Severity'
                  options={severityOptions}
                  isLoading={severities.isPending}
               />
            </div>
            <div>
               <SelectField
                  name='teamId'
                  label='Assign Team'
                  placeholder='Assign Team'
                  options={toOptions(teams.data)}
                  isLoading={teams.isPending}
               />
            </div>
         </div>
         <div className='flex flex-col gap-3'>
            <h3 className='text-xs font-medium text-muted-foreground'>Notification</h3>
            <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
               {checkboxes.map(({ name, label }) => (
                  <FormField
                     key={name}
                     control={form.control}
                     name={name}
                     render={({ field }) => (
                        <FormItem className='flex flex-row items-center gap-2 space-y-0'>
                           <FormControl>
                              <Checkbox
                                 checked={field.value}
                                 onCheckedChange={(checked) => field.onChange(checked)}
                              />
                           </FormControl>
                           <FormLabel className='font-normal text-foreground'>{label}</FormLabel>
                           <FormMessage />
                        </FormItem>
                     )}
                  />
               ))}
            </div>
         </div>
      </Section>
   );
}
