'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';

const schema = z.object({
   username: z.string().trim().min(1, 'Username is required'),
   password: z.string().min(1, 'Password is required'),
});

type SignInValues = z.infer<typeof schema>;

/** Only same-origin relative paths ("/x", not "//host" or "/\host"). */
function safeCallbackUrl(raw: string | null) {
   if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/';
   return raw;
}

export function SignInForm() {
   const router = useRouter();
   const searchParams = useSearchParams();
   const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl'));
   const [isLoading, setLoading] = useState(false);
   const [formError, setFormError] = useState<string | null>(null);

   const form = useForm<SignInValues>({
      resolver: zodResolver(schema),
      defaultValues: { username: '', password: '' },
   });

   async function onSubmit(values: SignInValues) {
      setLoading(true);
      setFormError(null);
      try {
         const { error } = await authClient.signIn.username({
            username: values.username,
            password: values.password,
         });
         if (error) {
            const message = error.message ?? 'Invalid username or password';
            setFormError(message);
            toast.error(message);
            setLoading(false);
            return;
         }
         router.push(callbackUrl);
         router.refresh();
      } catch {
         const message = 'Could not reach the server. Please try again.';
         setFormError(message);
         toast.error(message);
         setLoading(false);
      }
   }

   return (
      <Form {...form}>
         <form onSubmit={form.handleSubmit(onSubmit)} className='flex flex-col gap-5' noValidate>
            <FormField
               control={form.control}
               name='username'
               render={({ field }) => (
                  <FormItem>
                     <FormLabel>Username</FormLabel>
                     <FormControl>
                        <Input {...field} type='text' placeholder='Username' autoComplete='username' />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            <FormField
               control={form.control}
               name='password'
               render={({ field }) => (
                  <FormItem>
                     <FormLabel>Password</FormLabel>
                     <FormControl>
                        <Input
                           {...field}
                           type='password'
                           placeholder='Enter your password'
                           autoComplete='current-password'
                        />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            {formError && (
               <div
                  role='alert'
                  className='flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive ring-1 ring-destructive/20 ring-inset'
               >
                  <CircleAlert className='mt-0.5 size-4 shrink-0' aria-hidden />
                  <span>{formError}</span>
               </div>
            )}
            <Button type='submit' disabled={isLoading} className='mt-1 w-full'>
               {isLoading && <Loader2 className='size-4 animate-spin' aria-hidden />}
               Sign in
            </Button>
         </form>
      </Form>
   );
}
