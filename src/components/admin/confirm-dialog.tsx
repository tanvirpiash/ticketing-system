'use client';

import { Loader2Icon } from 'lucide-react';
import type * as React from 'react';

import {
   AlertDialog,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export type ConfirmDialogProps = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   title: React.ReactNode;
   description?: React.ReactNode;
   confirmLabel?: string;
   cancelLabel?: string;
   /** Styles the confirm button as destructive (red). */
   destructive?: boolean;
   /** Shows a spinner on the confirm button and blocks closing. */
   pending?: boolean;
   onConfirm: () => void;
};

/**
 * Controlled confirmation dialog. It stays open while `pending` so a mutation can finish;
 * the caller closes it (`onOpenChange(false)`) on success.
 */
export function ConfirmDialog({
   open,
   onOpenChange,
   title,
   description,
   confirmLabel = 'Confirm',
   cancelLabel = 'Cancel',
   destructive = false,
   pending = false,
   onConfirm,
}: ConfirmDialogProps) {
   return (
      <AlertDialog
         open={open}
         onOpenChange={(next) => {
            if (!pending) onOpenChange(next);
         }}
      >
         <AlertDialogContent>
            <AlertDialogHeader>
               <AlertDialogTitle>{title}</AlertDialogTitle>
               {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
            </AlertDialogHeader>
            <AlertDialogFooter>
               <Button variant='outline' disabled={pending} onClick={() => onOpenChange(false)}>
                  {cancelLabel}
               </Button>
               <Button
                  variant={destructive ? 'destructive' : 'default'}
                  className={destructive ? undefined : 'bg-primary'}
                  disabled={pending}
                  onClick={onConfirm}
               >
                  {pending ? <Loader2Icon className='size-4 animate-spin' /> : null}
                  {confirmLabel}
               </Button>
            </AlertDialogFooter>
         </AlertDialogContent>
      </AlertDialog>
   );
}
