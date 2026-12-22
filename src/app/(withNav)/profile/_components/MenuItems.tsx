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
      <div className='z-10 self-start overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm max-md:sticky max-md:top-0 max-md:overflow-auto'>
         <ul className='sticky top-0 flex w-auto flex-col p-0 max-md:w-full max-md:flex-row max-md:flex-nowrap'>
            {MENU_ITEMS.map((item) => {
               const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
               const Icon = item.icon;
               return (
                  <li
                     key={item.href}
                     className={cn(
                        active &&
                           'border-primary bg-menu-item-bg text-menu-item-color max-md:border-b-2 md:border-l-2',
                     )}
                  >
                     <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        title={item.label}
                        className='flex items-center justify-start gap-2 whitespace-nowrap px-4 py-3 text-sm'
                     >
                        <Icon className='h-4 w-4' />
                        <span className='text-xs font-medium md:max-lg:hidden'>{item.label}</span>
                     </Link>
                  </li>
               );
            })}
         </ul>
      </div>
   );
}
