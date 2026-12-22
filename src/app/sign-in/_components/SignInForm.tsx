'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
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

const inputClass =
   'w-full border-b-2 border-[#84818A] bg-transparent py-[8px] text-[#84818A] focus:border-b-2 focus:border-[#034EA1] focus:text-black focus:outline-0 aria-[invalid=true]:border-red-500';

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
         <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FormField
               control={form.control}
               name='username'
               render={({ field }) => (
                  <FormItem className='mb-6'>
                     <FormLabel className='font-medium'>Username</FormLabel>
                     <FormControl>
                        <input
                           {...field}
                           className={inputClass}
                           type='text'
                           placeholder='Username'
                           autoComplete='username'
                        />
                     </FormControl>
                     <FormMessage />
                  </FormItem>
               )}
            />
            <FormField
               control={form.control}
               name='password'
               render={({ field }) => (
                  <FormItem className='mb-9'>
                     <FormLabel className='font-medium'>Password</FormLabel>
                     <FormControl>
                        <input
                           {...field}
                           className={inputClass}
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
               <p role='alert' className='mb-4 text-sm font-medium text-red-500'>
                  {formError}
               </p>
            )}
            <div className='flex items-center justify-end gap-2'>
               <Button
                  type='submit'
                  disabled={isLoading}
                  className='h-auto rounded-[6px] bg-[#034EA1] px-[60px] py-[14px] font-medium text-white transition duration-300 ease-in-out hover:bg-[#034EA1] hover:opacity-90'
               >
                  {isLoading && <Loader2 className='h-4 w-4 animate-spin' aria-hidden />}
                  Sign In
               </Button>
            </div>
         </form>
      </Form>
   );
}
