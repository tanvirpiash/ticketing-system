'use client';

import { useFormContext } from 'react-hook-form';

import { FormControl, FormDescription, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';

import type { CreateTicketValues } from './schema';
import { Section } from './Section';

export function PublicNote() {
   const form = useFormContext<CreateTicketValues>();
   return (
      <Section title='Public Note' bodyClassName='w-[calc(90%+20px)]'>
         <FormField
            control={form.control}
            name='publicNote'
            render={({ field }) => (
               <FormItem>
                  <FormControl>
                     <Textarea placeholder='Type Public Note Description Here.' {...field} />
                  </FormControl>
                  <FormMessage />
               </FormItem>
            )}
         />
      </Section>
   );
}

export function PrivateNote() {
   const form = useFormContext<CreateTicketValues>();
   return (
      <Section title='Private Note' bodyClassName='w-[calc(90%+20px)]'>
         <FormField
            control={form.control}
            name='privateNote'
            render={({ field }) => (
               <FormItem>
                  <FormControl>
                     <Textarea placeholder='Type Private Note Here.' {...field} />
                  </FormControl>
                  <FormDescription>Only visible to staff.</FormDescription>
                  <FormMessage />
               </FormItem>
            )}
         />
      </Section>
   );
}
