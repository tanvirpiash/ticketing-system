import type { Metadata } from 'next';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getSession } from '@/lib/session';
import { SignInForm } from './_components/SignInForm';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignInPage() {
   if (await getSession()) redirect('/');

   return (
      <section className='flex h-screen'>
         <div className='relative hidden w-1/2 flex-col justify-between overflow-hidden bg-linear-to-br from-blue-600 via-blue-700 to-indigo-900 p-12 text-white lg:flex'>
            <div className='flex items-center gap-3 text-lg font-semibold'>
               <Image src='/logo-white.svg' alt='' width={36} height={36} priority />
               Ticketing System
            </div>
            <Image
               src='/sign-in-illustration.svg'
               alt='Illustration of a support ticket being resolved'
               width={480}
               height={400}
               className='mx-auto w-full max-w-md'
               priority
            />
            <div className='max-w-md'>
               <h2 className='text-2xl font-semibold'>Resolve customer issues faster.</h2>
               <p className='mt-2 text-sm text-blue-100'>
                  Log complaints, route them to the right team, track tasks and close the loop — all in one
                  place.
               </p>
            </div>
         </div>
         <div className='flex w-full items-center justify-center bg-white lg:w-1/2'>
            <div className='w-[385px] p-7 max-sm:p-4'>
               <div className='mb-8 flex items-center gap-3 lg:hidden'>
                  <Image src='/logo.svg' alt='' width={36} height={36} priority />
                  <span className='text-lg font-semibold'>Ticketing System</span>
               </div>
               <div className='mb-9'>
                  <h1 className='mb-3 text-[36px] font-medium'>Log In</h1>
                  <p className='text-[14px] font-medium text-[#84818A]'>
                     Contact your administrator for an account.
                  </p>
               </div>
               <Suspense>
                  <SignInForm />
               </Suspense>
            </div>
         </div>
      </section>
   );
}
