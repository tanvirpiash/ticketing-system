'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
   Sheet,
   SheetClose,
   SheetContent,
   SheetDescription,
   SheetHeader,
   SheetTitle,
} from '@/components/ui/sheet';
import { useTRPC } from '@/trpc/react';
import {
   BOARD_OPTIONS,
   DEGREE_OPTIONS,
   DURATION_OPTIONS,
   GRADE_OPTIONS,
   MAJOR_OPTIONS,
   type Qualification,
   YEAR_OPTIONS,
} from '../_lib/options';
import { SelectOrOther } from './SelectOrOther';

const schema = z.object({
   degree: z.string().trim().min(1, 'Degree is required'),
   institution: z.string().trim().min(1, 'Institution is required'),
   boardOrUniversity: z.string().trim(),
   majorIn: z.string().trim(),
   grade: z.string(),
   cgpa: z
      .string()
      .trim()
      .refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 10), {
         message: 'CGPA must be a number between 0 and 10',
      }),
   passingYear: z.string(),
   courseDurationYears: z.string(),
   achievement: z.string().trim(),
});

type Values = z.infer<typeof schema>;

const toValues = (q?: Qualification): Values => ({
   degree: q?.degree ?? '',
   institution: q?.institution ?? '',
   boardOrUniversity: q?.boardOrUniversity ?? '',
   majorIn: q?.majorIn ?? '',
   grade: q?.grade ?? '',
   cgpa: q?.cgpa == null ? '' : String(q.cgpa),
   passingYear: q?.passingYear ?? '',
   courseDurationYears: q?.courseDurationYears == null ? '' : String(q.courseDurationYears),
   achievement: q?.achievement ?? '',
});

const toInput = (v: Values) => ({
   degree: v.degree,
   institution: v.institution,
   boardOrUniversity: v.boardOrUniversity || null,
   majorIn: v.majorIn || null,
   grade: v.grade || null,
   cgpa: v.cgpa === '' ? null : Number(v.cgpa),
   passingYear: v.passingYear || null,
   courseDurationYears: v.courseDurationYears === '' ? null : Number(v.courseDurationYears),
   achievement: v.achievement || null,
});

type SimpleSelectProps = {
   items: readonly { value: string; label: string }[];
   value: string;
   onChange: (v: string) => void;
   children: React.ReactElement;
};

function SimpleSelect({ items, value, onChange, children }: SimpleSelectProps) {
   return (
      <Select items={items} value={value} onValueChange={onChange}>
         {children}
         <SelectContent>
            {items.map((o) => (
               <SelectItem key={o.value} value={o.value}>
                  {o.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
}

function QualificationForm({ qualification, onDone }: { qualification?: Qualification; onDone: () => void }) {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(qualification) });

   const onSuccess = async (message: string) => {
      await qc.invalidateQueries({ queryKey: trpc.profile.qualifications.queryKey() });
      toast.success(message);
      onDone();
   };
   const add = useMutation(
      trpc.profile.addQualification.mutationOptions({
         onSuccess: () => onSuccess('Qualification added'),
         onError: (err) => toast.error(err.message),
      }),
   );
   const update = useMutation(
      trpc.profile.updateQualification.mutationOptions({
         onSuccess: () => onSuccess('Qualification updated'),
         onError: (err) => toast.error(err.message),
      }),
   );
   const pending = add.isPending || update.isPending;

   function onSubmit(values: Values) {
      const input = toInput(values);
      if (qualification) update.mutate({ id: qualification.id, ...input });
      else add.mutate(input);
   }

   return (
      <Form {...form}>
         <form
            id='qualification-form'
            className='flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-6'
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
         >
            <div className='grid gap-x-4 gap-y-5 sm:grid-cols-2'>
               <FormField
                  control={form.control}
                  name='degree'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Name of Degree *</FormLabel>
                        <FormControl>
                           <SelectOrOther
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              options={DEGREE_OPTIONS}
                              placeholder='Select degree'
                              otherPlaceholder='Type the degree name'
                           />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='institution'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Name of the Institution *</FormLabel>
                        <FormControl>
                           <Input {...field} placeholder='Name of the Institution' />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='boardOrUniversity'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Board / University</FormLabel>
                        <FormControl>
                           <SelectOrOther
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              options={BOARD_OPTIONS}
                              placeholder='Select board'
                              otherPlaceholder='University or other board'
                           />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='majorIn'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Major in / Group</FormLabel>
                        <FormControl>
                           <SelectOrOther
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              options={MAJOR_OPTIONS}
                              placeholder='Select group'
                              otherPlaceholder='e.g. Computer Science'
                           />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='grade'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Result Grade / Division</FormLabel>
                        <SimpleSelect items={GRADE_OPTIONS} value={field.value} onChange={field.onChange}>
                           <FormControl>
                              <SelectTrigger onBlur={field.onBlur}>
                                 <SelectValue placeholder='Select result' />
                              </SelectTrigger>
                           </FormControl>
                        </SimpleSelect>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='cgpa'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>CGPA / GPA</FormLabel>
                        <FormControl>
                           <Input
                              {...field}
                              type='number'
                              inputMode='decimal'
                              step='0.01'
                              min='0'
                              max='10'
                              placeholder='e.g. 3.75'
                           />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='passingYear'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Passing Year</FormLabel>
                        <SimpleSelect items={YEAR_OPTIONS} value={field.value} onChange={field.onChange}>
                           <FormControl>
                              <SelectTrigger onBlur={field.onBlur}>
                                 <SelectValue placeholder='Select year' />
                              </SelectTrigger>
                           </FormControl>
                        </SimpleSelect>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='courseDurationYears'
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Course Duration</FormLabel>
                        <SimpleSelect items={DURATION_OPTIONS} value={field.value} onChange={field.onChange}>
                           <FormControl>
                              <SelectTrigger onBlur={field.onBlur}>
                                 <SelectValue placeholder='Select duration' />
                              </SelectTrigger>
                           </FormControl>
                        </SimpleSelect>
                        <FormMessage />
                     </FormItem>
                  )}
               />
               <FormField
                  control={form.control}
                  name='achievement'
                  render={({ field }) => (
                     <FormItem className='sm:col-span-2'>
                        <FormLabel>Achievement</FormLabel>
                        <FormControl>
                           <Input {...field} placeholder='Awards, distinctions, scholarships…' />
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
               />
            </div>
         </form>
         <div className='flex items-center justify-end gap-2 border-t border-border px-6 py-4'>
            <SheetClose render={<Button variant='outline' />}>Cancel</SheetClose>
            <Button type='submit' form='qualification-form' disabled={pending}>
               {pending ? 'Saving…' : 'Submit'}
            </Button>
         </div>
      </Form>
   );
}

type SheetProps = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   /** Row being edited; omit to add a new qualification. */
   qualification?: Qualification | undefined;
};

export function QualificationFormSheet({ open, onOpenChange, qualification }: SheetProps) {
   return (
      <Sheet open={open} onOpenChange={onOpenChange}>
         <SheetContent className='flex w-full flex-col gap-0 p-0 sm:max-w-2xl' showCloseButton>
            <SheetHeader className='gap-1 space-y-0 border-b border-border px-6 py-5 pr-12 text-left'>
               <SheetTitle className='text-base font-semibold text-foreground'>
                  {qualification ? 'Update Academic Qualification' : 'Add Academic Qualification'}
               </SheetTitle>
               <SheetDescription>Fields marked * are required.</SheetDescription>
            </SheetHeader>
            {open && (
               <QualificationForm
                  key={qualification?.id ?? 'new'}
                  qualification={qualification}
                  onDone={() => onOpenChange(false)}
               />
            )}
         </SheetContent>
      </Sheet>
   );
}
