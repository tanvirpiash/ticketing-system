'use client';

import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, Lock } from 'lucide-react';
import { useTicket } from '@/components/ticket/use-ticket';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';
import { format } from 'date-fns';

export default function Conversation() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data, isPending, error } = useQuery(
      trpc.activity.listByTicket.queryOptions({ ticketId: ticket.id, types: ['note'] }),
   );

   return (
      <section className='@container bg-white flex flex-col gap-4 pb-6'>
         {isPending ? (
            <Skeleton className='h-28 w-full' />
         ) : error ? (
            <p className='text-sm text-red-600'>{error.message}</p>
         ) : data.length === 0 ? (
            <p className='text-sm text-[#949494]'>No notes yet. Start the conversation below.</p>
         ) : (
            // Oldest first so the conversation reads top-down towards the composer.
            data.toReversed().map((note) => (
               <article
                  key={note.id}
                  className={cn('border border-[#ecebeb]', note.isPrivate && 'border-amber-200')}
               >
                  <header
                     className={cn(
                        'py-3 pl-4 pr-5 flex items-center justify-between bg-[#f9f9f9] border-b border-[#ecebeb]',
                        note.isPrivate && 'bg-amber-50 border-amber-200',
                     )}
                  >
                     <div className='flex items-center justify-start gap-2'>
                        <Avatar>
                           {note.actorImage ? <AvatarImage src={note.actorImage} alt='' /> : null}
                           <AvatarFallback>{initials(note.actorName)}</AvatarFallback>
                        </Avatar>
                        <h2 className='text-sm font-bold leading-[22px]'>{note.actorName ?? 'Unknown'}</h2>
                        {note.isPrivate ? (
                           <Badge
                              variant='outline'
                              className='gap-1 border-amber-300 bg-amber-100 text-amber-800'
                           >
                              <Lock className='size-3' /> Private
                           </Badge>
                        ) : null}
                     </div>
                     <div className='flex items-center justify-start gap-4'>
                        <time
                           dateTime={note.createdAt.toISOString()}
                           className='text-[#949494] flex items-center justify-start gap-2'
                        >
                           <Calendar size={16} />
                           <span className='text-xs font-normal'>{formatDate(note.createdAt)}</span>
                        </time>
                        <time
                           dateTime={note.createdAt.toISOString()}
                           className='text-[#949494] flex items-center justify-start gap-2'
                        >
                           <Clock size={16} />
                           <span className='text-xs font-normal'>{format(note.createdAt, 'p')}</span>
                        </time>
                     </div>
                  </header>
                  <p className='pl-[13px] pt-4 pr-4 pb-6 text-sm whitespace-pre-line wrap-break-word'>
                     {note.body}
                  </p>
               </article>
            ))
         )}
      </section>
   );
}
