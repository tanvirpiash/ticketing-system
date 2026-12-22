'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2Icon } from 'lucide-react';
import * as React from 'react';
import { type DefaultValues, type FieldPathByValue, type FieldValues, useForm } from 'react-hook-form';
import type { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Combobox } from '@/components/ui/combobox';
import {
   Form,
   FormControl,
   FormDescription,
   FormField,
   FormItem,
   FormLabel,
   FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export type FieldOption = { value: string; label: string };

type FieldBase = {
   label: string;
   placeholder?: string;
   description?: string;
   /** Only render the field when creating / when editing. */
   only?: 'create' | 'edit';
   disabled?: boolean;
};

/** Form field definitions. `name` is restricted to keys whose value type fits the widget. */
export type FieldDef<TValues extends FieldValues> =
   | (FieldBase & {
        kind: 'text';
        name: FieldPathByValue<TValues, string>;
        type?: 'text' | 'email' | 'password' | 'tel';
        autoComplete?: string;
     })
   | (FieldBase & { kind: 'textarea'; name: FieldPathByValue<TValues, string> })
   | (FieldBase & {
        kind: 'select';
        name: FieldPathByValue<TValues, string>;
        options: readonly FieldOption[];
        loading?: boolean;
     })
   | (FieldBase & {
        kind: 'combobox';
        name: FieldPathByValue<TValues, string>;
        options: readonly FieldOption[];
        loading?: boolean;
     })
   | (FieldBase & { kind: 'checkbox'; name: FieldPathByValue<TValues, boolean> });

export type ResourceFormSheetProps<TValues extends FieldValues> = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   mode: 'create' | 'edit';
   title: string;
   description?: string;
   /** Input type == output type (no transforms) so the form values are exactly `TValues`. */
   schema: z.ZodType<TValues, TValues>;
   fields: readonly FieldDef<TValues>[];
   /** Values the form is (re)initialised with every time the sheet opens. */
   values: TValues;
   /** Resolve to close the sheet; reject (throw) to keep it open. */
   onSubmit: (values: TValues) => Promise<unknown>;
   submitLabel?: string;
};

/** Sheet with a react-hook-form + zod form generated from `fields`. */
export function ResourceFormSheet<TValues extends FieldValues>(props: ResourceFormSheetProps<TValues>) {
   const { open, onOpenChange, title, description } = props;
   return (
      <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
         <SheetContent showCloseButton className='flex w-full flex-col gap-0 p-0 sm:max-w-2xl'>
            <SheetHeader className='gap-1 space-y-0 border-b border-border px-6 py-5 pr-12 text-left'>
               <SheetTitle className='text-base font-semibold text-foreground'>{title}</SheetTitle>
               {description ? <SheetDescription>{description}</SheetDescription> : null}
            </SheetHeader>
            {/* Remount per open so the form starts from fresh values. */}
            {open ? <ResourceForm {...props} /> : null}
         </SheetContent>
      </Sheet>
   );
}

function ResourceForm<TValues extends FieldValues>({
   mode,
   schema,
   fields,
   values,
   onSubmit,
   onOpenChange,
   submitLabel,
}: ResourceFormSheetProps<TValues>) {
   const form = useForm<TValues, unknown, TValues>({
      resolver: zodResolver<TValues, unknown, TValues>(schema),
      defaultValues: values as DefaultValues<TValues>,
   });
   const [pending, setPending] = React.useState(false);

   const submit = form.handleSubmit(async (data) => {
      setPending(true);
      try {
         await onSubmit(data);
         onOpenChange(false);
      } catch {
         // The caller reports the error (toast); keep the sheet open for corrections.
      } finally {
         setPending(false);
      }
   });

   const visible = fields.filter((f) => !f.only || f.only === mode);
   // Compact fields (text/select/combobox) sit two per row; a field left alone on its row spans it.
   const isWide = (f: (typeof visible)[number]) => f.kind === 'textarea' || f.kind === 'checkbox';
   const compact = visible.filter((f) => !isWide(f));
   const loneField = compact.length % 2 === 1 ? compact.at(-1) : undefined;

   return (
      <Form {...form}>
         <form onSubmit={submit} className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
            <fieldset className='grid gap-x-4 gap-y-5 px-6 py-6 sm:grid-cols-2' disabled={pending}>
               {visible.map((field) => (
                  <div
                     key={field.name}
                     className={cn((isWide(field) || field === loneField) && 'sm:col-span-2')}
                  >
                     <FieldRenderer field={field} control={form.control} />
                  </div>
               ))}
            </fieldset>
            <div className='sticky bottom-0 mt-auto flex items-center justify-end gap-2 border-t border-border bg-card px-6 py-4'>
               <Button variant='outline' disabled={pending} onClick={() => onOpenChange(false)}>
                  Cancel
               </Button>
               <Button type='submit' disabled={pending}>
                  {pending ? <Loader2Icon className='size-4 animate-spin' /> : null}
                  {submitLabel ?? (mode === 'create' ? 'Submit' : 'Update')}
               </Button>
            </div>
         </form>
      </Form>
   );
}

type FieldRendererProps<TValues extends FieldValues> = {
   field: FieldDef<TValues>;
   control: ReturnType<typeof useForm<TValues, unknown, TValues>>['control'];
};

function FieldRenderer<TValues extends FieldValues>({ field: def, control }: FieldRendererProps<TValues>) {
   if (def.kind === 'checkbox') {
      return (
         <FormField
            control={control}
            name={def.name}
            render={({ field }) => (
               <FormItem className='flex flex-row items-start gap-3 rounded-lg border border-border p-4'>
                  <FormControl>
                     <Checkbox
                        checked={field.value === true}
                        onCheckedChange={(checked) => field.onChange(checked)}
                        disabled={def.disabled}
                     />
                  </FormControl>
                  <div className='flex flex-col gap-1'>
                     <FormLabel className='leading-none'>{def.label}</FormLabel>
                     {def.description ? <FormDescription>{def.description}</FormDescription> : null}
                  </div>
                  <FormMessage />
               </FormItem>
            )}
         />
      );
   }

   return (
      <FormField
         control={control}
         name={def.name}
         render={({ field }) => {
            const value = typeof field.value === 'string' ? field.value : '';
            let input: React.ReactElement;
            switch (def.kind) {
               case 'text':
                  input = (
                     <Input
                        {...field}
                        value={value}
                        type={def.type ?? 'text'}
                        autoComplete={def.autoComplete}
                        placeholder={def.placeholder}
                        disabled={def.disabled}
                     />
                  );
                  break;
               case 'textarea':
                  input = (
                     <Textarea
                        {...field}
                        value={value}
                        placeholder={def.placeholder}
                        disabled={def.disabled}
                     />
                  );
                  break;
               case 'select':
                  input = (
                     <Select
                        value={value}
                        onValueChange={(v) => field.onChange(v)}
                        items={def.options}
                        disabled={def.disabled}
                     >
                        <SelectTrigger className='w-full' onBlur={field.onBlur}>
                           <SelectValue
                              placeholder={def.loading ? 'Loading…' : (def.placeholder ?? 'Select')}
                           />
                        </SelectTrigger>
                        <SelectContent>
                           {def.options.map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                 {o.label}
                              </SelectItem>
                           ))}
                        </SelectContent>
                     </Select>
                  );
                  break;
               case 'combobox':
                  input = (
                     <Combobox
                        items={def.options}
                        value={value}
                        onValueChange={(v) => field.onChange(v ?? '')}
                        onBlur={field.onBlur}
                        placeholder={def.placeholder}
                        loading={def.loading}
                        disabled={def.disabled}
                     />
                  );
                  break;
            }
            return (
               <FormItem>
                  <FormLabel>{def.label}</FormLabel>
                  <FormControl>{input}</FormControl>
                  {def.description ? <FormDescription>{def.description}</FormDescription> : null}
                  <FormMessage />
               </FormItem>
            );
         }}
      />
   );
}
