'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, Eye, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useInvalidateTicket, useMe, useTicket } from '@/components/ticket/use-ticket';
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
import { formatBytes, formatDateTime } from '@/lib/format';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';
import UploadAttachment from './UploadAttachment';

type Attachment = RouterOutputs['attachment']['listByTicket'][number];

const headClass = 'relative text-black whitespace-nowrap';
const cellClass = 'border border-border-color';
const iconButton = 'p-[5.5px] rounded-[4px] border border-[#bbbbbb] hover:bg-slate-50';

export default function Attachments() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const me = useMe();
   const { data, isPending, error } = useQuery(
      trpc.attachment.listByTicket.queryOptions({ ticketId: ticket.id }),
   );
   const [toDelete, setToDelete] = useState<Attachment | null>(null);

   return (
      <fieldset className='@container border border-[#ecebeb] flex flex-col w-full'>
         <h2 className='text-sm font-bold leading-5 border-b border-[#ecebeb] bg-[#f9f9f9] py-3 px-5 flex items-center justify-between z-50'>
            Attachments
            <UploadAttachment ticketId={ticket.id} />
         </h2>
         <div className='overflow-x-auto p-5 bg-white'>
            <Table className='border-collapse table-auto'>
               <TableHeader>
                  <TableRow className='bg-[#fafafa] border border-[#fafafa] font-medium text-sm leading-[22px]'>
                     <TableHead className={`${headClass} w-[6%]`}>SL #</TableHead>
                     <TableHead className={headClass}>File Name</TableHead>
                     <TableHead className={headClass}>Size</TableHead>
                     <TableHead className={headClass}>Notes</TableHead>
                     <TableHead className={headClass}>Uploaded By</TableHead>
                     <TableHead className={headClass}>Date</TableHead>
                     <TableHead className={`${headClass} w-[10%]`}>Action</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {isPending ? (
                     <TableRow>
                        <TableCell className={cellClass} colSpan={7}>
                           <Skeleton className='h-6 w-full' />
                        </TableCell>
                     </TableRow>
                  ) : error ? (
                     <TableRow>
                        <TableCell className={`${cellClass} text-red-600`} colSpan={7}>
                           {error.message}
                        </TableCell>
                     </TableRow>
                  ) : data.length === 0 ? (
                     <TableRow>
                        <TableCell className={`${cellClass} text-center text-slate-500`} colSpan={7}>
                           No files attached yet.
                        </TableCell>
                     </TableRow>
                  ) : (
                     data.map((file, index) => {
                        const canDelete = !!me && (me.id === file.uploadedById || me.role === 'admin');
                        return (
                           <TableRow key={file.id} className='font-normal text-[13px] leading-5'>
                              <TableCell className={cellClass}>{index + 1}</TableCell>
                              <TableCell className={`${cellClass} max-w-64 truncate`} title={file.fileName}>
                                 {file.fileName}
                              </TableCell>
                              <TableCell className={`${cellClass} whitespace-nowrap`}>
                                 {formatBytes(file.size)}
                              </TableCell>
                              <TableCell className={`${cellClass} whitespace-pre-line`}>
                                 {file.notes ?? '—'}
                              </TableCell>
                              <TableCell className={cellClass}>{file.uploadedByName ?? '—'}</TableCell>
                              <TableCell className={`${cellClass} whitespace-nowrap`}>
                                 {formatDateTime(file.createdAt)}
                              </TableCell>
                              <TableCell className={cellClass}>
                                 <span className='flex items-center justify-center gap-2'>
                                    <a
                                       href={`/api/attachments/${file.id}`}
                                       target='_blank'
                                       rel='noopener noreferrer'
                                       className={iconButton}
                                       title='View'
                                       aria-label={`View ${file.fileName}`}
                                    >
                                       <Eye color='#0077cc' size={18} />
                                    </a>
                                    <a
                                       href={`/api/attachments/${file.id}?download=1`}
                                       download={file.fileName}
                                       className={iconButton}
                                       title='Download'
                                       aria-label={`Download ${file.fileName}`}
                                    >
                                       <Download color='#0077cc' size={18} />
                                    </a>
                                    {canDelete ? (
                                       <button
                                          type='button'
                                          className={iconButton}
                                          title='Delete'
                                          aria-label={`Delete ${file.fileName}`}
                                          onClick={() => setToDelete(file)}
                                       >
                                          <Trash2 color='#ff2626' size={18} />
                                       </button>
                                    ) : null}
                                 </span>
                              </TableCell>
                           </TableRow>
                        );
                     })
                  )}
               </TableBody>
            </Table>
         </div>
         <DeleteAttachment file={toDelete} onClose={() => setToDelete(null)} />
      </fieldset>
   );
}

function DeleteAttachment({ file, onClose }: { file: Attachment | null; onClose: () => void }) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const remove = useMutation(
      trpc.attachment.delete.mutationOptions({
         onSuccess: async () => {
            await invalidate('attachment');
            toast.success('File deleted');
            onClose();
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <AlertDialog
         open={file !== null}
         onOpenChange={(open) => {
            if (!open && !remove.isPending) onClose();
         }}
      >
         <AlertDialogContent>
            <AlertDialogHeader>
               <AlertDialogTitle>Delete this file?</AlertDialogTitle>
               <AlertDialogDescription>
                  “{file?.fileName}” will be permanently removed from the ticket.
               </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
               <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
               <Button
                  variant='destructive'
                  disabled={remove.isPending}
                  onClick={() => file && remove.mutate({ id: file.id })}
               >
                  {remove.isPending ? 'Deleting…' : 'Delete'}
               </Button>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}
