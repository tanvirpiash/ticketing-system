'use client';

import { LogOut, Menu, UserCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { authClient } from '@/lib/auth-client';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { isNavItemActive, NAV_ITEMS } from './nav-items';

export type ShellUser = {
   name: string;
   email: string;
   role: string;
};

function Brand({ className }: { className?: string }) {
   return (
      <Link href='/' className={cn('flex items-center gap-2.5 font-semibold text-slate-900', className)}>
         <Image src='/logo.svg' alt='' width={28} height={28} className='size-7' priority />
         <span className='tracking-tight'>Ticketing System</span>
      </Link>
   );
}

function NavLinks({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
   const pathname = usePathname();
   return (
      <nav className='grid items-start gap-0.5 px-3 text-sm font-medium'>
         {NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin).map((item) => {
            const active = isNavItemActive(item, pathname);
            const Icon = item.icon;
            return (
               <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                     'flex items-center gap-3 rounded-lg px-3 py-2 transition-colors',
                     active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )}
               >
                  <Icon className={cn('h-4 w-4', active ? 'text-blue-600' : 'text-slate-400')} />
                  {item.label}
               </Link>
            );
         })}
      </nav>
   );
}

function UserMenu({ user }: { user: ShellUser }) {
   const router = useRouter();

   async function handleSignOut() {
      const { error } = await authClient.signOut();
      if (error) {
         toast.error(error.message ?? 'Could not sign out');
         return;
      }
      router.push('/sign-in');
      router.refresh();
   }

   return (
      <DropdownMenu>
         <DropdownMenuTrigger
            render={<Button variant='ghost' className='h-10 gap-2.5 rounded-full pl-1 pr-3' />}
            aria-label='Open user menu'
         >
            <Avatar className='h-8 w-8'>
               <AvatarFallback className='bg-blue-600 text-xs font-semibold text-white'>
                  {initials(user.name)}
               </AvatarFallback>
            </Avatar>
            <span className='hidden text-sm font-medium text-slate-700 sm:inline'>{user.name}</span>
         </DropdownMenuTrigger>
         <DropdownMenuContent align='end' className='min-w-56'>
            <DropdownMenuLabel>
               <p className='text-sm font-semibold'>{user.name}</p>
               <p className='truncate text-xs font-normal text-slate-500'>{user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/profile')}>
               <UserCircle className='h-4 w-4' />
               Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive' onClick={() => void handleSignOut()}>
               <LogOut className='h-4 w-4' />
               Sign out
            </DropdownMenuItem>
         </DropdownMenuContent>
      </DropdownMenu>
   );
}

export function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
   const [mobileOpen, setMobileOpen] = useState(false);
   const isAdmin = user.role === 'admin';

   return (
      <div className='grid h-screen overflow-hidden md:grid-cols-[220px_1fr] lg:grid-cols-[248px_1fr]'>
         <aside className='hidden border-r border-slate-200 bg-white md:block'>
            <div className='flex h-full max-h-screen flex-col gap-3'>
               <div className='flex h-14 items-center px-6 lg:h-[60px]'>
                  <Brand />
               </div>
               <div className='flex-1 overflow-y-auto'>
                  <NavLinks isAdmin={isAdmin} />
               </div>
            </div>
         </aside>
         <div className='overflow-hidden md:max-w-[calc(100vw-220px)] lg:max-w-[calc(100vw-248px)]'>
            <header className='flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur md:justify-end lg:h-[60px] lg:px-6'>
               <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                  <SheetTrigger
                     render={<Button variant='outline' size='icon' className='shrink-0 md:hidden' />}
                     aria-label='Open navigation menu'
                  >
                     <Menu className='h-5 w-5' />
                  </SheetTrigger>
                  <SheetContent side='left' className='flex flex-col gap-2 p-0'>
                     <SheetTitle className='sr-only'>Navigation</SheetTitle>
                     <div className='flex h-14 items-center border-b border-slate-200 px-6'>
                        <Brand />
                     </div>
                     <NavLinks isAdmin={isAdmin} onNavigate={() => setMobileOpen(false)} />
                  </SheetContent>
               </Sheet>
               <UserMenu user={user} />
            </header>
            <main className='mx-auto max-h-[calc(100vh-56px)] max-w-[1536px] overflow-y-auto p-4 lg:max-h-[calc(100vh-60px)] lg:p-6'>
               {children}
            </main>
         </div>
      </div>
   );
}
