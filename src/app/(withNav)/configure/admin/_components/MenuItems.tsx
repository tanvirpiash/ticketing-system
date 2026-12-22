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

type MenuItem = { url: string; text: string; icon: LucideIcon };

const menuItems: MenuItem[] = [
   { url: '/configure/admin/complaint-source', text: 'Complaint Source Info', icon: ContactIcon },
   { url: '/configure/admin/complaint-source-entity', text: 'Complaint Source Entity', icon: SignpostIcon },
   { url: '/configure/admin/complaint-manage-entity', text: 'Complaint Manage Entity', icon: NetworkIcon },
   { url: '/configure/admin/complaint-incident-category', text: 'Incident Category', icon: ShapesIcon },
   { url: '/configure/admin/complaint-incident-nature', text: 'Incident Nature', icon: ActivityIcon },
   { url: '/configure/admin/complaint-incident-type', text: 'Incident Type', icon: TagIcon },
   { url: '/configure/admin/complaint-incident-severity', text: 'Incident Severity', icon: GaugeIcon },
   { url: '/configure/admin/team-information-setup', text: 'Teams', icon: UsersRoundIcon },
   { url: '/configure/admin/team-member-setup', text: 'Team Members', icon: UsersIcon },
   { url: '/configure/admin/approval-activity-setup', text: 'Approval Activity Setup', icon: ListChecksIcon },
   { url: '/configure/admin/process-event-setup', text: 'Process Event Setup', icon: CalendarClockIcon },
   { url: '/configure/admin/process-info', text: 'Process Info', icon: WorkflowIcon },
   { url: '/configure/admin/customer-category', text: 'Customer Category', icon: SquareStackIcon },
   { url: '/configure/admin/customers', text: 'Customers', icon: BuildingIcon },
   { url: '/configure/admin/users', text: 'Users', icon: UserCogIcon },
];

export default function MenuItems() {
   const pathname = usePathname();
   return (
      <div className='z-10 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xs:max-md:sticky xs:max-md:top-0 xs:max-md:overflow-auto'>
         <ul className='@container sticky top-0 flex w-auto flex-col p-0 xs:max-md:w-full xs:max-md:flex-row xs:max-md:flex-nowrap'>
            {menuItems.map(({ url, text, icon: Icon }) => {
               const active = pathname === url || pathname.startsWith(`${url}/`);
               return (
                  <li
                     key={url}
                     className={cn(
                        active &&
                           'border-primary bg-menu-item-bg text-menu-item-color xs:max-md:border-b-2 md:border-l-2',
                     )}
                  >
                     <Link
                        className='flex items-center justify-center gap-2 px-4 py-3 text-sm whitespace-nowrap @[100px]:justify-start'
                        href={url}
                        title={text}
                     >
                        <Icon size={20} color='#343741' className='shrink-0' />
                        <span className='hidden overflow-hidden text-ellipsis whitespace-nowrap @[100px]:block md:max-lg:hidden'>
                           {text}
                        </span>
                     </Link>
                  </li>
               );
            })}
         </ul>
      </div>
   );
}
