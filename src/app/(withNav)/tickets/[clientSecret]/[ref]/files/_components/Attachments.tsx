'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, Eye, FileText, Paperclip, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState, SectionHeader } from '@/components/ticket/section';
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

const COLS = 7;
const iconButton = 'size-8 text-muted-foreground hover:text-foreground';

export default function Attachments() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const me = useMe();
   const { data, isPending, error } = useQuery(
      trpc.attachment.listByTicket.queryOptions({ ticketId: ticket.id }),
   );
   const [toDelete, setToDelete] = useState<Attachment | null>(null);

   return (
      <section aria-labelledby='attachments-title'>
         <SectionHeader
            title={<span id='attachments-title'>Attachments</span>}
            description='Images, PDF, DOC/DOCX and TXT files up to 5 MB.'
            actions={<UploadAttachment ticketId={ticket.id} />}
         />
         {!isPending && !error && data.length === 0 ? (
            <EmptyState
               icon={Paperclip}
               title='No files attached yet'
               hint='Uploaded files will appear here.'
            />
         ) : (
            <div className='overflow-x-auto'>
               <Table className='table-auto'>
                  <TableHeader>
                     <TableRow>
                        <TableHead className='w-12 pl-5'>SL #</TableHead>
                        <TableHead>File Name</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead>Uploaded By</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className='pr-5 text-right'>Action</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {isPending ? (
                        <TableRow>
                           <TableCell className='px-5' colSpan={COLS}>
                              <Skeleton className='h-6 w-full' />
                           </TableCell>
                        </TableRow>
                     ) : error ? (
                        <TableRow>
                           <TableCell className='px-5 text-destructive' colSpan={COLS}>
                              {error.message}
                           </TableCell>
                        </TableRow>
                     ) : (
                        data.map((file, index) => {
                           const canDelete = !!me && (me.id === file.uploadedById || me.role === 'admin');
                           return (
                              <TableRow key={file.id}>
                                 <TableCell className='pl-5 text-muted-foreground tabular-nums'>
                                    {index + 1}
                                 </TableCell>
                                 <TableCell className='max-w-64' title={file.fileName}>
                                    <span className='flex items-center gap-2'>
                                       <FileText
                                          className='size-4 shrink-0 text-muted-foreground'
                                          aria-hidden
                                       />
                                       <span className='truncate font-medium text-foreground'>
                                          {file.fileName}
                                       </span>
                                    </span>
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap text-muted-foreground tabular-nums'>
                                    {formatBytes(file.size)}
                                 </TableCell>
                                 <TableCell className='whitespace-pre-line'>{file.notes ?? '—'}</TableCell>
                                 <TableCell className='whitespace-nowrap'>
                                    {file.uploadedByName ?? '—'}
                                 </TableCell>
                                 <TableCell className='whitespace-nowrap text-muted-foreground'>
                                    {formatDateTime(file.createdAt)}
                                 </TableCell>
                                 <TableCell className='pr-5'>
                                    <span className='flex items-center justify-end gap-1'>
                                       <Button
                                          variant='ghost'
                                          size='icon'
                                          className={iconButton}
                                          nativeButton={false}
                                          render={
                                             <a
                                                href={`/api/attachments/${file.id}`}
                                                target='_blank'
                                                rel='noopener noreferrer'
                                                title='View'
                                                aria-label={`View ${file.fileName}`}
                                             />
                                          }
                                       >
                                          <Eye className='size-4' />
                                       </Button>
                                       <Button
                                          variant='ghost'
                                          size='icon'
                                          className={iconButton}
                                          nativeButton={false}
                                          render={
                                             <a
                                                href={`/api/attachments/${file.id}?download=1`}
                                                download={file.fileName}
                                                title='Download'
                                                aria-label={`Download ${file.fileName}`}
                                             />
                                          }
                                       >
                                          <Download className='size-4' />
                                       </Button>
                                       {canDelete ? (
                                          <Button
                                             variant='ghost'
                                             size='icon'
                                             className='size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
                                             title='Delete'
                                             aria-label={`Delete ${file.fileName}`}
                                             onClick={() => setToDelete(file)}
                                          >
                                             <Trash2 className='size-4' />
                                          </Button>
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
         )}
         <DeleteAttachment file={toDelete} onClose={() => setToDelete(null)} />
      </section>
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
