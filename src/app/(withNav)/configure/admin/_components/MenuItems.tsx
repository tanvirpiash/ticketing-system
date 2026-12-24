'use client';

import {
   ActivityIcon,
   BuildingIcon,
   CalendarClockIcon,
   ContactIcon,
   GaugeIcon,
   type LucideIcon,
   NetworkIcon,
   ShapesIcon,
   SignpostIcon,
   SquareStackIcon,
   TagIcon,
   UserCogIcon,
   UsersIcon,
   UsersRoundIcon,
   WorkflowIcon,
   ListChecksIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';
import { useEffect, useRef } from 'react';

type MenuItem = { url: string; text: string; icon: LucideIcon };
type MenuSection = { title: string; items: MenuItem[] };

const menuSections: MenuSection[] = [
   {
      title: 'Lookups',
      items: [
         { url: '/configure/admin/complaint-source', text: 'Complaint Source Info', icon: ContactIcon },
         {
            url: '/configure/admin/complaint-source-entity',
            text: 'Complaint Source Entity',
            icon: SignpostIcon,
         },
         {
            url: '/configure/admin/complaint-manage-entity',
            text: 'Complaint Manage Entity',
            icon: NetworkIcon,
         },
         { url: '/configure/admin/complaint-incident-category', text: 'Incident Category', icon: ShapesIcon },
         { url: '/configure/admin/complaint-incident-nature', text: 'Incident Nature', icon: ActivityIcon },
         { url: '/configure/admin/complaint-incident-type', text: 'Incident Type', icon: TagIcon },
         { url: '/configure/admin/complaint-incident-severity', text: 'Incident Severity', icon: GaugeIcon },
         {
            url: '/configure/admin/approval-activity-setup',
            text: 'Approval Activity Setup',
            icon: ListChecksIcon,
         },
         {
            url: '/configure/admin/process-event-setup',
            text: 'Process Event Setup',
            icon: CalendarClockIcon,
         },
         { url: '/configure/admin/process-info', text: 'Process Info', icon: WorkflowIcon },
         { url: '/configure/admin/customer-category', text: 'Customer Category', icon: SquareStackIcon },
      ],
   },
   {
      title: 'Organisation',
      items: [
         { url: '/configure/admin/team-information-setup', text: 'Teams', icon: UsersRoundIcon },
         { url: '/configure/admin/team-member-setup', text: 'Team Members', icon: UsersIcon },
         { url: '/configure/admin/customers', text: 'Customers', icon: BuildingIcon },
         { url: '/configure/admin/users', text: 'Users', icon: UserCogIcon },
      ],
   },
];

export default function MenuItems() {
   const pathname = usePathname();
   const navRef = useRef<HTMLElement>(null);
   // On phones the menu is a swipeable row: keep the current page's item in view.
   useEffect(() => {
      navRef.current
         ?.querySelector(`a[href="${pathname}"], [aria-current=page]`)
         ?.scrollIntoView({ inline: 'center', block: 'nearest' });
   }, [pathname]);
   return (
      <nav
         ref={navRef}
         aria-label='Configuration'
         className='@container no-scrollbar z-10 rounded-xl border bg-card text-card-foreground xs:max-md:sticky xs:max-md:top-0 xs:max-md:overflow-x-auto'
      >
         <div className='sticky top-0 flex flex-col gap-4 p-2 xs:max-md:flex-row xs:max-md:gap-1'>
            {menuSections.map((section) => (
               <div key={section.title} className='flex flex-col gap-0.5 xs:max-md:flex-row'>
                  <p className='hidden px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground lg:@[100px]:block'>
                     {section.title}
                  </p>
                  <ul className='flex flex-col gap-0.5 xs:max-md:flex-row'>
                     {section.items.map(({ url, text, icon: Icon }) => {
                        const active = pathname === url || pathname.startsWith(`${url}/`);
                        return (
                           <li key={url}>
                              <Link
                                 href={url}
                                 title={text}
                                 aria-current={active ? 'page' : undefined}
                                 className={cn(
                                    'flex items-center justify-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors @[100px]:justify-start',
                                    active
                                       ? 'bg-accent font-medium text-accent-foreground'
                                       : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                 )}
                              >
                                 <Icon className='size-4 shrink-0' />
                                 <span className='hidden truncate @[100px]:block md:max-lg:hidden'>
                                    {text}
                                 </span>
                              </Link>
                           </li>
                        );
                     })}
                  </ul>
               </div>
            ))}
         </div>
      </nav>
   );
}
