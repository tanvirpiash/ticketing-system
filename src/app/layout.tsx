import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { cn } from '@/lib/utils';
import './globals.css';
import { Providers } from './providers';

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
   title: { default: 'Ticketing System', template: '%s · Ticketing System' },
   description: 'Customer complaint & incident ticketing',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
   return (
      <html lang='en' suppressHydrationWarning>
         <body
            className={cn(
               'bg-dom-bg font-sans antialiased w-screen h-screen overflow-hidden',
               geistSans.variable,
               geistMono.variable,
            )}
         >
            <Providers>{children}</Providers>
         </body>
      </html>
   );
}
