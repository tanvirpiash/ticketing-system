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
      <Link href='/' className={cn('flex items-center gap-2 font-semibold', className)}>
         <Image src='/logo-white.svg' alt='' width={28} height={28} className='size-7' priority />
         <span>Ticketing System</span>
      </Link>
   );
}

function NavLinks({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
   const pathname = usePathname();
   return (
      <nav className='grid items-start gap-1 px-2 text-sm font-medium lg:px-4'>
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
                     'flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary',
                     active ? 'bg-menu-item-bg text-primary' : 'text-muted-foreground',
                  )}
               >
                  <Icon className='h-4 w-4' />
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
            render={<Button variant='secondary' size='icon' className='rounded-full' />}
            aria-label='Open user menu'
         >
            <Avatar className='h-9 w-9'>
               <AvatarFallback className='bg-white text-sm font-semibold text-primary'>
                  {initials(user.name)}
               </AvatarFallback>
            </Avatar>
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
      <div className='grid h-screen overflow-hidden md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]'>
         <aside className='hidden bg-white md:block'>
            <div className='flex h-full max-h-screen flex-col gap-2'>
               <div className='flex h-14 items-center border-b bg-primary px-4 text-white lg:h-[60px] lg:px-6'>
                  <Brand />
               </div>
               <div className='flex-1 overflow-y-auto'>
                  <NavLinks isAdmin={isAdmin} />
               </div>
            </div>
         </aside>
         <div className='overflow-hidden md:max-w-[calc(100vw-220px)] lg:max-w-[calc(100vw-280px)]'>
            <header className='flex h-14 items-center justify-between gap-4 border-b bg-primary px-4 md:justify-end lg:h-[60px] lg:px-6'>
               <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                  <SheetTrigger
                     render={<Button variant='outline' size='icon' className='shrink-0 md:hidden' />}
                     aria-label='Open navigation menu'
                  >
                     <Menu className='h-5 w-5' />
                  </SheetTrigger>
                  <SheetContent side='left' className='flex flex-col gap-2 p-0'>
                     <SheetTitle className='sr-only'>Navigation</SheetTitle>
                     <div className='flex h-14 items-center bg-primary px-4 text-white'>
                        <Brand />
                     </div>
                     <NavLinks isAdmin={isAdmin} onNavigate={() => setMobileOpen(false)} />
                  </SheetContent>
               </Sheet>
               <UserMenu user={user} />
            </header>
            <main className='mx-auto max-h-[calc(100vh-56px)] max-w-[1536px] overflow-y-auto p-4 lg:max-h-[calc(100vh-60px)]'>
               {children}
            </main>
         </div>
      </div>
   );
}
