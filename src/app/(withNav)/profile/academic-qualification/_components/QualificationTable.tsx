'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
   AlertDialog,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTRPC } from '@/trpc/react';
import type { Qualification } from '../_lib/options';
import { QualificationFormSheet } from './QualificationFormSheet';

const COLUMNS: { key: keyof Qualification; label: string; format?: (q: Qualification) => string }[] = [
   { key: 'degree', label: 'Name of Degree' },
   { key: 'institution', label: 'Institution' },
   { key: 'boardOrUniversity', label: 'Board / University' },
   { key: 'majorIn', label: 'Major in / Group' },
   { key: 'grade', label: 'Result Grade / Division' },
   { key: 'cgpa', label: 'CGPA', format: (q) => (q.cgpa == null ? '—' : q.cgpa.toFixed(2)) },
   { key: 'passingYear', label: 'Passing Year' },
   {
      key: 'courseDurationYears',
      label: 'Course Duration',
      format: (q) =>
         q.courseDurationYears == null
            ? '—'
            : `${q.courseDurationYears} year${q.courseDurationYears === 1 ? '' : 's'}`,
   },
   { key: 'achievement', label: 'Achievement' },
];

function cellText(q: Qualification, col: (typeof COLUMNS)[number]) {
   if (col.format) return col.format(q);
   const v = q[col.key];
   return v == null || v === '' ? '—' : String(v);
}

export default function QualificationTable() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const { data, isPending, error } = useQuery(trpc.profile.qualifications.queryOptions());

   const [sheetOpen, setSheetOpen] = useState(false);
   const [editing, setEditing] = useState<Qualification | undefined>(undefined);
   const [deleting, setDeleting] = useState<Qualification | null>(null);

   const remove = useMutation(
      trpc.profile.deleteQualification.mutationOptions({
         onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: trpc.profile.qualifications.queryKey() });
            toast.success('Qualification deleted');
            setDeleting(null);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   function openForm(q?: Qualification) {
      setEditing(q);
      setSheetOpen(true);
   }

   return (
      <>
         <div className='flex items-center justify-between border-b border-border-color p-4'>
            <h2 className='font-semibold'>Academic Qualification</h2>
            <Button size='sm' variant='outline' onClick={() => openForm()}>
               <PlusCircle className='h-4 w-4' />
               Add
            </Button>
         </div>

         {isPending ? (
            <div className='flex flex-col gap-2 p-4'>
               <Skeleton className='h-8' />
               <Skeleton className='h-8' />
               <Skeleton className='h-8' />
            </div>
         ) : error ? (
            <p className='p-4 text-sm text-red-500'>Could not load qualifications: {error.message}</p>
         ) : data.length === 0 ? (
            <p className='p-8 text-center text-sm text-slate-500'>
               No academic qualifications yet. Use <strong>Add</strong> to create one.
            </p>
         ) : (
            <Table>
               <TableHeader>
                  <TableRow>
                     <TableHead>SL</TableHead>
                     {COLUMNS.map((c) => (
                        <TableHead key={c.key} className='whitespace-nowrap'>
                           {c.label}
                        </TableHead>
                     ))}
                     <TableHead className='text-right'>Action</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {data.map((q, index) => (
                     <TableRow key={q.id}>
                        <TableCell>{index + 1}</TableCell>
                        {COLUMNS.map((c) => (
                           <TableCell key={c.key}>{cellText(q, c)}</TableCell>
                        ))}
                        <TableCell>
                           <span className='flex items-center justify-end gap-1'>
                              <Button
                                 size='icon'
                                 variant='ghost'
                                 className='h-8 w-8'
                                 aria-label={`Edit ${q.degree}`}
                                 onClick={() => openForm(q)}
                              >
                                 <Pencil className='h-4 w-4' />
                              </Button>
                              <Button
                                 size='icon'
                                 variant='ghost'
                                 className='h-8 w-8 text-red-500 hover:text-red-600'
                                 aria-label={`Delete ${q.degree}`}
                                 onClick={() => setDeleting(q)}
                              >
                                 <Trash2 className='h-4 w-4' />
                              </Button>
                           </span>
                        </TableCell>
                     </TableRow>
                  ))}
               </TableBody>
            </Table>
         )}

         <QualificationFormSheet open={sheetOpen} onOpenChange={setSheetOpen} qualification={editing} />

         <AlertDialog
            open={deleting !== null}
            onOpenChange={(open) => {
               if (!open && !remove.isPending) setDeleting(null);
            }}
         >
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Delete this qualification?</AlertDialogTitle>
                  <AlertDialogDescription>
                     {deleting ? `${deleting.degree} — ${deleting.institution}` : null} will be permanently
                     removed. This cannot be undone.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
                  <Button
                     variant='destructive'
                     disabled={remove.isPending}
                     onClick={() => deleting && remove.mutate({ id: deleting.id })}
                  >
                     {remove.isPending ? 'Deleting…' : 'Delete'}
                  </Button>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </>
   );
}
