'use client';

import { useFormContext, useWatch } from 'react-hook-form';

import { FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { type CreateTicketValues, DESCRIPTION_MAX } from './schema';
import { Section } from './Section';

export function Description() {
   const form = useFormContext<CreateTicketValues>();
   const length = useWatch({ control: form.control, name: 'description' }).length;

   return (
      <Section title='Description' bodyClassName='flex w-[calc(90%+20px)] flex-col gap-2'>
         <FormField
            control={form.control}
            name='description'
            render={({ field }) => (
               <FormItem>
                  <FormControl>
                     <Textarea placeholder='Type Ticket Description Here.' rows={5} {...field} />
                  </FormControl>
                  <FormMessage />
               </FormItem>
            )}
         />
         <span
            className={cn(
               'text-[10px] font-normal text-[#65676F]',
               length > DESCRIPTION_MAX && 'font-semibold text-red-600',
            )}
         >
            {length}/{DESCRIPTION_MAX} characters
         </span>
      </Section>
   );
}
