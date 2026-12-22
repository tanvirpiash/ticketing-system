'use client';

import { useMutation } from '@tanstack/react-query';
import { SquarePen } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { type LookupOption, LookupSelect } from '@/components/ticket/lookup-select';
import { type TicketDetail, useInvalidateTicket } from '@/components/ticket/use-ticket';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useTRPC } from '@/trpc/react';

type Field = 'severityId' | 'natureId' | 'typeId';

type QuickEditProps = {
   ticket: TicketDetail;
   field: Field;
   label: string;
   options: readonly LookupOption[] | undefined;
   /** Current value display (badge). */
   children: ReactNode;
};

/** Sidebar value with a pencil popover that updates one classification id of the ticket. */
export default function QuickEdit({ ticket, field, label, options, children }: QuickEditProps) {
   const trpc = useTRPC();
   const invalidate = useInvalidateTicket();
   const current = ticket[field] == null ? '' : String(ticket[field]);
   const [open, setOpen] = useState(false);
   const [value, setValue] = useState(current);

   const update = useMutation(
      trpc.ticket.update.mutationOptions({
         onSuccess: async () => {
            await invalidate();
            toast.success(`${label} updated`);
            setOpen(false);
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   const editable = ticket.status === 'open';

   return (
      <div className='flex items-center justify-between gap-2'>
         <div className='font-medium text-xs leading-6'>{children}</div>
         {editable ? (
            <Popover
               open={open}
               onOpenChange={(next) => {
                  setOpen(next);
                  if (next) setValue(current);
               }}
            >
               <PopoverTrigger
                  aria-label={`Edit ${label}`}
                  className='rounded p-1 text-[#000AFFD9] hover:bg-slate-100'
               >
                  <SquarePen size={14} />
               </PopoverTrigger>
               <PopoverContent align='end'>
                  <form
                     className='bg-white flex flex-col gap-4'
                     onSubmit={(e) => {
                        e.preventDefault();
                        const patch: Partial<Record<Field, string | null>> = {
                           [field]: value === '' ? null : value,
                        };
                        update.mutate({ id: ticket.id, ...patch });
                     }}
                  >
                     <div className='flex flex-col gap-2'>
                        <Label htmlFor={`quick-edit-${field}`}>{label}</Label>
                        <LookupSelect
                           id={`quick-edit-${field}`}
                           options={options}
                           value={value}
                           onValueChange={setValue}
                           placeholder={`Select ${label}`}
                           clearable
                        />
                     </div>
                     <div className='flex items-center justify-end gap-2'>
                        <PopoverClose render={<Button variant='outline' size='sm' />}>Cancel</PopoverClose>
                        <Button
                           type='submit'
                           size='sm'
                           className='bg-[#0077cc] text-[13px] text-white hover:bg-[#0077cc]/90'
                           disabled={update.isPending || value === current}
                        >
                           {update.isPending ? 'Saving…' : 'Update'}
                        </Button>
                     </div>
                  </form>
               </PopoverContent>
            </Popover>
         ) : null}
      </div>
   );
}
