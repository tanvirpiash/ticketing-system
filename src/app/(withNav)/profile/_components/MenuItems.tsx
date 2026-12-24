'use client';

import { GraduationCap, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const MENU_ITEMS = [
   { href: '/profile', label: 'Overview', icon: UserRound, exact: true },
   {
      href: '/profile/academic-qualification',
      label: 'Academic Qualification',
      icon: GraduationCap,
      exact: false,
   },
] as const;

export default function MenuItems() {
   const pathname = usePathname();
   return (
      <nav
         aria-label='Profile'
         className='no-scrollbar z-10 shrink-0 rounded-xl border bg-card p-2 text-card-foreground md:w-56 md:max-lg:w-auto max-md:sticky max-md:top-0 max-md:overflow-x-auto'
      >
         <ul className='flex flex-col gap-0.5 max-md:flex-row'>
            {MENU_ITEMS.map((item) => {
               const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
               const Icon = item.icon;
               return (
                  <li key={item.href}>
                     <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        title={item.label}
                        className={cn(
                           'flex items-center justify-start gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors',
                           active
                              ? 'bg-accent font-medium text-accent-foreground'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                     >
                        <Icon className='size-4 shrink-0' />
                        <span className='md:max-lg:hidden'>{item.label}</span>
                     </Link>
                  </li>
               );
            })}
         </ul>
      </nav>
   );
}
