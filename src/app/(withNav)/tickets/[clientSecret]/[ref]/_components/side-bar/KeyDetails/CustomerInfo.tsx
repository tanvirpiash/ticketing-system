'use client';

import { useQuery } from '@tanstack/react-query';
import { Briefcase, Building2, type LucideIcon, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { useTicket } from '@/components/ticket/use-ticket';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initials } from '@/lib/format';
import { customerUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

function Fact({
   icon: Icon,
   label,
   value,
}: {
   icon: LucideIcon;
   label: string;
   value: string | null | undefined;
}) {
   return (
      <div className='flex items-start gap-2.5'>
         <dt className='pt-0.5 text-muted-foreground'>
            <Icon className='size-4' aria-hidden />
            <span className='sr-only'>{label}</span>
         </dt>
         <dd className={value ? 'min-w-0 text-sm text-foreground' : 'text-sm text-muted-foreground'}>
            {value || '—'}
         </dd>
      </div>
   );
}

export default function CustomerInfo() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data } = useQuery(
      trpc.customer.byCode.queryOptions({ clientCode: ticket.clientCode, branchCode: ticket.branchCode }),
   );

   return (
      <section aria-label='Customer information' className='flex flex-col gap-4 px-5 py-4'>
         <div className='flex items-center gap-3'>
            <Avatar className='size-9'>
               <AvatarFallback className='bg-primary/10 text-xs font-medium text-primary'>
                  {initials(ticket.customerName)}
               </AvatarFallback>
            </Avatar>
            <div className='min-w-0 flex-1'>
               <p className='truncate text-sm font-medium text-foreground'>{ticket.customerName}</p>
               <p className='font-mono text-xs text-muted-foreground'>
                  {ticket.clientCode}:{ticket.branchCode}
               </p>
            </div>
            <Link
               href={customerUrl(ticket)}
               className='shrink-0 text-xs text-primary underline-offset-4 hover:text-primary/80 hover:underline'
            >
               All tickets
            </Link>
         </div>
         <dl className='flex flex-col gap-2'>
            <Fact icon={Phone} label='Phone' value={data?.phone} />
            <Fact icon={MapPin} label='Address' value={data?.address} />
            <Fact icon={Briefcase} label='Customer category' value={ticket.customerCategory} />
            <Fact icon={Building2} label='Business type' value={data?.businessType} />
         </dl>
      </section>
   );
}
