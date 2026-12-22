import {
   CheckCircle2,
   LayoutDashboard,
   type LucideIcon,
   PlusCircle,
   Settings,
   Ticket,
   UserCheck,
   UserCircle,
} from 'lucide-react';

export type NavItem = {
   href: string;
   label: string;
   icon: LucideIcon;
   /** Path prefix used to decide if the item is active (defaults to `href`). */
   match?: string;
   adminOnly?: boolean;
};

export const NAV_ITEMS: readonly NavItem[] = [
   { href: '/', label: 'Dashboard', icon: LayoutDashboard },
   { href: '/tickets', label: 'Team tickets', icon: Ticket },
   { href: '/assigned', label: 'Assigned to me', icon: UserCheck },
   { href: '/resolved', label: 'Resolved by me', icon: CheckCircle2 },
   { href: '/create-ticket', label: 'Create ticket', icon: PlusCircle },
   { href: '/configure/admin', label: 'Configure', icon: Settings, match: '/configure', adminOnly: true },
   { href: '/profile', label: 'Profile', icon: UserCircle },
];

export function isNavItemActive(item: NavItem, pathname: string) {
   const base = item.match ?? item.href;
   if (base === '/') return pathname === '/';
   return pathname === base || pathname.startsWith(`${base}/`);
}
