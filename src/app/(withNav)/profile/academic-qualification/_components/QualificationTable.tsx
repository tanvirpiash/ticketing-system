'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { RowActionButton } from '@/components/admin/row-action-button';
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
         <div className='flex items-center justify-between gap-3 border-b border-border px-5 py-3.5'>
            <div>
               <h2 className='text-sm font-semibold text-foreground'>Academic Qualification</h2>
               <p className='text-xs text-muted-foreground'>Degrees and certificates you have completed.</p>
            </div>
            <Button size='sm' onClick={() => openForm()}>
               <Plus className='size-4' />
               Add
            </Button>
         </div>

         {isPending ? (
            <div className='flex flex-col gap-2 p-5'>
               <Skeleton className='h-8' />
               <Skeleton className='h-8' />
               <Skeleton className='h-8' />
            </div>
         ) : error ? (
            <p className='p-5 text-sm text-destructive'>Could not load qualifications: {error.message}</p>
         ) : data.length === 0 ? (
            <div className='flex flex-col items-center gap-2 px-5 py-12 text-center'>
               <span className='flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'>
                  <GraduationCap className='size-5' />
               </span>
               <p className='text-sm font-medium text-foreground'>No academic qualifications yet</p>
               <p className='text-sm text-muted-foreground'>
                  Use <strong className='font-medium text-foreground'>Add</strong> to create one.
               </p>
            </div>
         ) : (
            <Table>
               <TableHeader>
                  <TableRow>
                     <TableHead className='w-12'>SL</TableHead>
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
                        <TableCell className='text-muted-foreground tabular-nums'>{index + 1}</TableCell>
                        {COLUMNS.map((c, i) => (
                           <TableCell
                              key={c.key}
                              className={i === 0 ? 'font-medium text-foreground' : undefined}
                           >
                              {cellText(q, c)}
                           </TableCell>
                        ))}
                        <TableCell>
                           <span className='flex items-center justify-end gap-0.5'>
                              <RowActionButton label={`Edit ${q.degree}`} onClick={() => openForm(q)}>
                                 <Pencil />
                              </RowActionButton>
                              <RowActionButton
                                 label={`Delete ${q.degree}`}
                                 tone='danger'
                                 onClick={() => setDeleting(q)}
                              >
                                 <Trash2 />
                              </RowActionButton>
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
