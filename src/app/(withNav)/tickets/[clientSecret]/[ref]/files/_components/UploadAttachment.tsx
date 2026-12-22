'use client';

import { useMutation } from '@tanstack/react-query';
import { FileText, Upload, CloudUpload } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useModalParam } from '@/components/ticket/use-modal-param';
import { useInvalidateTicket } from '@/components/ticket/use-ticket';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogClose,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatBytes } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = 'image/*,.pdf,.doc,.docx,.txt';
/** Mirrors the server's ALLOWED_MIME check in the attachment router. */
const ALLOWED_MIME =
   /^(image\/.+|application\/pdf|text\/plain|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/;

function validate(file: File): string | null {
   if (file.size === 0) return 'The file is empty';
   if (file.size > MAX_BYTES) return `Max file size is 5 MB (this file is ${formatBytes(file.size)})`;
   if (!ALLOWED_MIME.test(file.type)) return 'Only images, PDF, DOC/DOCX and TXT files are allowed';
   return null;
}

export default function UploadAttachment({ ticketId }: { ticketId: number }) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const [open, setOpen] = useModalParam();
   const [file, setFile] = useState<File | null>(null);
   const [notes, setNotes] = useState('');
   const [fileError, setFileError] = useState<string | null>(null);

   const upload = useMutation(
      trpc.attachment.upload.mutationOptions({
         onSuccess: async (row) => {
            await invalidate('attachment');
            toast.success(`Uploaded ${row.fileName}`);
            reset();
            setOpen(false);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   function reset() {
      setFile(null);
      setNotes('');
      setFileError(null);
   }

   return (
      <Dialog
         open={open}
         onOpenChange={(next) => {
            if (upload.isPending) return;
            setOpen(next);
            if (!next) reset();
         }}
      >
         <DialogTrigger render={<Button size='sm' />}>
            <Upload className='size-3.5' aria-hidden /> Add Attachment
         </DialogTrigger>
         <DialogContent className='sm:max-w-md'>
            <DialogHeader>
               <DialogTitle>Upload File</DialogTitle>
               <DialogDescription>
                  Accepted file formats are image, pdf, doc/docx and txt. Max file size is 5 MB.
               </DialogDescription>
            </DialogHeader>
            <form
               id='fileUploadForm'
               className='flex flex-col gap-4'
               onSubmit={(e) => {
                  e.preventDefault();
                  if (!file) {
                     setFileError('Choose a file');
                     return;
                  }
                  const problem = validate(file);
                  if (problem) {
                     setFileError(problem);
                     return;
                  }
                  const fd = new FormData();
                  fd.set('ticketId', String(ticketId));
                  fd.set('file', file);
                  if (notes.trim()) fd.set('notes', notes.trim());
                  upload.mutate(fd);
               }}
            >
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='fileDetails'>Upload File</Label>
                  <div
                     className={cn(
                        'relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/40 px-4 py-8 text-center transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 hover:border-primary/50 hover:bg-primary/5',
                        file && !fileError && 'border-primary/40 bg-primary/5',
                        fileError && 'border-destructive/50 bg-destructive/5',
                     )}
                  >
                     <span className='flex size-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-sm'>
                        {file ? (
                           <FileText className='size-5' aria-hidden />
                        ) : (
                           <CloudUpload className='size-5' aria-hidden />
                        )}
                     </span>
                     {file ? (
                        <p className='max-w-full truncate text-sm font-medium text-foreground'>
                           {file.name}
                           <span className='font-normal text-muted-foreground'>
                              {' '}
                              · {formatBytes(file.size)}
                           </span>
                        </p>
                     ) : (
                        <p className='text-sm text-foreground'>
                           <span className='font-medium text-primary'>Click to choose a file</span> or drag it
                           here
                        </p>
                     )}
                     <p id='fileDetailsHint' className='text-xs text-muted-foreground'>
                        Images, PDF, DOC/DOCX or TXT · up to 5 MB
                     </p>
                     {/* Transparent native input covering the zone: native click + drag-and-drop. */}
                     <input
                        id='fileDetails'
                        type='file'
                        accept={ACCEPT}
                        aria-invalid={!!fileError}
                        aria-describedby='fileDetailsHint'
                        className='absolute inset-0 cursor-pointer opacity-0'
                        onChange={(e) => {
                           const picked = e.target.files?.[0] ?? null;
                           setFile(picked);
                           setFileError(picked ? validate(picked) : null);
                        }}
                     />
                  </div>
                  {fileError ? (
                     <p role='alert' className='text-xs text-destructive'>
                        {fileError}
                     </p>
                  ) : null}
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='fileNotes'>File Description</Label>
                  <Textarea
                     id='fileNotes'
                     maxLength={1000}
                     placeholder='Type File Description Here.'
                     value={notes}
                     onChange={(e) => setNotes(e.target.value)}
                  />
               </div>
            </form>
            <DialogFooter>
               <DialogClose render={<Button variant='outline' />} disabled={upload.isPending}>
                  Cancel
               </DialogClose>
               <Button type='submit' form='fileUploadForm' disabled={upload.isPending || !!fileError}>
                  {upload.isPending ? 'Uploading…' : 'Upload File'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
