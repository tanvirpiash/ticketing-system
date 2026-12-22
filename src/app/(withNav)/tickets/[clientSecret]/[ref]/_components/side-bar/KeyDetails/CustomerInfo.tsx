'use client';

import { useQuery } from '@tanstack/react-query';
import { Briefcase, Building2, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { useTicket } from '@/components/ticket/use-ticket';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initials } from '@/lib/format';
import { customerUrl } from '@/lib/ticket-url';
import { useTRPC } from '@/trpc/react';

export default function CustomerInfo() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data } = useQuery(
      trpc.customer.byCode.queryOptions({ clientCode: ticket.clientCode, branchCode: ticket.branchCode }),
   );

   return (
      <section className='@container py-4 px-3 bg-white'>
         <h2 className='flex items-center justify-between pb-4 text-xs font-medium leading-[18px] text-[#949494]'>
            Customer Information
            <Link href={customerUrl(ticket)} className='font-normal text-[#0009FF]'>
               All tickets
            </Link>
         </h2>
         <table className='border-collapse'>
            <tbody className='font-medium text-xs leading-5'>
               <tr>
                  <td className='pr-4 pb-2 align-top'>
                     <Avatar className='size-[18px] text-[9px]'>
                        <AvatarFallback>{initials(ticket.customerName)}</AvatarFallback>
                     </Avatar>
                     <span className='sr-only'>Customer</span>
                  </td>
                  <td className='pb-2'>
                     {ticket.customerName} <br />
                     <span className='text-[#9BA5CA]'>
                        ID - {ticket.clientCode}:{ticket.branchCode}
                     </span>
                  </td>
               </tr>
               <tr>
                  <td className='pr-4 pb-2'>
                     <Phone size={18} color='#636AFF' />
                  </td>
                  <td className='pb-2'>{data?.phone ?? '—'}</td>
               </tr>
               <tr>
                  <td className='pr-4 pb-2'>
                     <MapPin size={18} color='#636AFF' />
                  </td>
                  <td className='pb-2'>{data?.address ?? '—'}</td>
               </tr>
               <tr>
                  <td className='pr-4 pb-2'>
                     <Briefcase size={18} color='#636AFF' />
                  </td>
                  <td className='pb-2'>{ticket.customerCategory ?? '—'}</td>
               </tr>
               <tr>
                  <td className='pr-4'>
                     <Building2 size={18} color='#636AFF' />
                  </td>
                  <td>{data?.businessType ?? '—'}</td>
               </tr>
            </tbody>
         </table>
      </section>
   );
}
