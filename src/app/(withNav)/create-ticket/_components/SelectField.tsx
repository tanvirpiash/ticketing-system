'use client';

import type * as React from 'react';
import { useFormContext } from 'react-hook-form';

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

import type { CreateTicketValues, StringFieldName } from './schema';

export type SelectFieldOption = { value: string; label: React.ReactNode };

type SelectFieldProps = {
   name: StringFieldName;
   label: string;
   placeholder: string;
   options: readonly SelectFieldOption[] | undefined;
   isLoading?: boolean;
};

/** A labelled select bound to a string field of the create-ticket form. */
export function SelectField({ name, label, placeholder, options, isLoading }: SelectFieldProps) {
   const form = useFormContext<CreateTicketValues>();

   if (isLoading) {
      return (
         <div className='flex flex-col gap-2'>
            <Skeleton className='h-4 w-1/3' />
            <Skeleton className='h-9 w-full' />
         </div>
      );
   }

   return (
      <FormField
         control={form.control}
         name={name}
         render={({ field }) => (
            <FormItem>
               <FormLabel>{label}</FormLabel>
               <Select items={options} value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                     <SelectTrigger className='w-full' onBlur={field.onBlur}>
                        <SelectValue placeholder={placeholder} />
                     </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                     {options?.length ? (
                        options.map((option) => (
                           <SelectItem key={option.value} value={option.value}>
                              {option.label}
                           </SelectItem>
                        ))
                     ) : (
                        <div className='px-2 py-1.5 text-sm text-muted-foreground'>No options</div>
                     )}
                  </SelectContent>
               </Select>
               <FormMessage />
            </FormItem>
         )}
      />
   );
}

/** `{ id, name }` rows → select options. */
export const toOptions = (rows: readonly { id: number; name: string }[] | undefined) =>
   rows?.map((row) => ({ value: String(row.id), label: row.name }));
