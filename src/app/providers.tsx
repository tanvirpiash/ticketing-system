'use client';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { ThemeProvider } from '@/components/theme/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TRPCReactProvider } from '@/trpc/react';

export function Providers({ children }: { children: React.ReactNode }) {
   return (
      <ThemeProvider>
         <TRPCReactProvider>
            <NuqsAdapter>
               <TooltipProvider>
                  {children}
                  <Toaster richColors closeButton />
               </TooltipProvider>
            </NuqsAdapter>
         </TRPCReactProvider>
      </ThemeProvider>
   );
}
