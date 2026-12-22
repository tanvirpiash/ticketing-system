'use client';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TRPCReactProvider } from '@/trpc/react';

export function Providers({ children }: { children: React.ReactNode }) {
   return (
      <TRPCReactProvider>
         <NuqsAdapter>
            <TooltipProvider>
               {children}
               <Toaster richColors closeButton />
            </TooltipProvider>
         </NuqsAdapter>
      </TRPCReactProvider>
   );
}
