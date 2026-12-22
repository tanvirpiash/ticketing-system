'use client';

import { useMutation } from '@tanstack/react-query';
import { Upload } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatBytes } from '@/lib/format';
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
         <DialogTrigger
            render={
               <Button
                  variant='outline'
                  className='h-auto text-xs font-medium py-1 px-2 border-2 border-[#005EC4] text-[#005EC4] rounded-md bg-white hover:bg-slate-100 hover:text-slate-900 hover:border-slate-900'
               />
            }
         >
            <Upload className='size-3.5' /> Add Attachment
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
               className='flex flex-col gap-3'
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
                  <Label htmlFor='fileDetails' className='font-normal text-xs leading-4 text-[#69707D]'>
                     Upload File
                  </Label>
                  <Input
                     id='fileDetails'
                     type='file'
                     accept={ACCEPT}
                     aria-invalid={!!fileError}
                     onChange={(e) => {
                        const picked = e.target.files?.[0] ?? null;
                        setFile(picked);
                        setFileError(picked ? validate(picked) : null);
                     }}
                  />
                  {file && !fileError ? (
                     <p className='text-xs text-[#69707D]'>
                        {file.name} · {formatBytes(file.size)}
                     </p>
                  ) : null}
                  {fileError ? <p className='text-xs text-red-600'>{fileError}</p> : null}
               </div>
               <div className='flex flex-col gap-2'>
                  <Label htmlFor='fileNotes' className='font-normal text-xs leading-4 text-[#69707D]'>
                     File Description
                  </Label>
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
