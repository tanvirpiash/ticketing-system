'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

type Me = RouterOutputs['user']['me'];

const schema = z.object({
   name: z.string().trim().min(1, 'Name is required').max(200),
   designation: z.string().trim().max(200),
   department: z.string().trim().max(200),
   phone: z.string().trim().max(50),
});

type Values = z.infer<typeof schema>;

const FIELDS = [
   { name: 'name', label: 'Full name *', placeholder: 'Full name' },
   { name: 'designation', label: 'Designation', placeholder: 'e.g. Assistant Manager' },
   { name: 'department', label: 'Department', placeholder: 'e.g. Customer Support' },
   { name: 'phone', label: 'Phone', placeholder: '+880…' },
] as const;

const toValues = (me: Me): Values => ({
   name: me.name,
   designation: me.designation ?? '',
   department: me.department ?? '',
   phone: me.phone ?? '',
});

export default function EditProfileDialog({ me }: { me: Me }) {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const router = useRouter();
   const [open, setOpen] = useState(false);
   const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(me) });

   const update = useMutation(
      trpc.user.updateProfile.mutationOptions({
         onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: trpc.user.pathKey() });
            toast.success('Profile updated');
            setOpen(false);
            router.refresh();
         },
         onError: (err) => toast.error(err.message),
      }),
   );

   return (
      <Dialog
         open={open}
         onOpenChange={(next) => {
            if (next) form.reset(toValues(me));
            setOpen(next);
         }}
      >
         <DialogTrigger render={<Button variant='outline' size='sm' className='place-self-start' />}>
            <Pencil className='h-4 w-4' />
            Edit profile
         </DialogTrigger>
         <DialogContent className='sm:max-w-lg'>
            <DialogHeader>
               <DialogTitle>Edit profile</DialogTitle>
               <DialogDescription>
                  Email, username and team are managed by an administrator.
               </DialogDescription>
            </DialogHeader>
            <Form {...form}>
               <form
                  id='edit-profile-form'
                  className='grid gap-4'
                  onSubmit={form.handleSubmit((values) => update.mutate(values))}
               >
                  {FIELDS.map((f) => (
                     <FormField
                        key={f.name}
                        control={form.control}
                        name={f.name}
                        render={({ field }) => (
                           <FormItem>
                              <FormLabel>{f.label}</FormLabel>
                              <FormControl>
                                 <Input {...field} placeholder={f.placeholder} />
                              </FormControl>
                              <FormMessage />
                           </FormItem>
                        )}
                     />
                  ))}
               </form>
            </Form>
            <DialogFooter>
               <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
               <Button
                  type='submit'
                  form='edit-profile-form'
                  disabled={update.isPending}
                  className='bg-primary hover:bg-primary/90'
               >
                  <Save className='h-4 w-4' />
                  {update.isPending ? 'Saving…' : 'Save'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
