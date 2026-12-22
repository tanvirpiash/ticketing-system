'use client';

import type { UseFormReturn } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import type { TicketFormValues } from '../form-values';

type Props = { form: UseFormReturn<TicketFormValues>; disabled: boolean };

export default function Description({ form, disabled }: Props) {
   return (
      <fieldset className='@container border-collapse border flex flex-col'>
         <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between'>
            Description
         </h2>
         <div className='p-5 bg-white flex flex-col gap-4 w-[calc(90%+20px)]'>
            <FormField
               control={form.control}
               name='description'
               rules={{
                  validate: (v) => v.trim().length > 0 || 'Description is required',
                  maxLength: { value: 2000, message: 'Max 2000 characters' },
               }}
               render={({ field }) => (
                  <FormItem>
                     <FormControl>
                        <Textarea
                           placeholder='Type Ticket Description Here.'
                           className='min-h-28'
                           disabled={disabled}
                           {...field}
                        />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            <div className='flex items-center gap-8'>
               <FormField
                  control={form.control}
                  name='sendNotification'
                  render={({ field }) => (
                     <FormItem className='flex flex-row items-center gap-2 space-y-0'>
                        <FormControl>
                           <Checkbox
                              checked={field.value}
                              onCheckedChange={(checked) => field.onChange(checked)}
                              disabled={disabled}
                           />
                        </FormControl>
                        <FormLabel className='font-normal'>Send notification</FormLabel>
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='sendEmail'
                  render={({ field }) => (
                     <FormItem className='flex flex-row items-center gap-2 space-y-0'>
                        <FormControl>
                           <Checkbox
                              checked={field.value}
                              onCheckedChange={(checked) => field.onChange(checked)}
                              disabled={disabled}
                           />
                        </FormControl>
                        <FormLabel className='font-normal'>Send email</FormLabel>
                     </FormItem>
                  )}
               />
            </div>
         </div>
      </fieldset>
   );
}
