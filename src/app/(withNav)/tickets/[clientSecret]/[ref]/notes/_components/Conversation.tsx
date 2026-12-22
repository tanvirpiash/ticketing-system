'use client';

import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Lock, MessageSquare } from 'lucide-react';
import { EmptyState } from '@/components/ticket/section';
import { useTicket } from '@/components/ticket/use-ticket';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useTRPC } from '@/trpc/react';

export default function Conversation() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const { data, isPending, error } = useQuery(
      trpc.activity.listByTicket.queryOptions({ ticketId: ticket.id, types: ['note'] }),
   );

   if (isPending) {
      return (
         <div className='flex gap-3'>
            <Skeleton className='size-8 rounded-full' />
            <Skeleton className='h-28 flex-1 rounded-xl' />
         </div>
      );
   }
   if (error) return <p className='text-sm text-destructive'>{error.message}</p>;
   if (data.length === 0) {
      return (
         <EmptyState
            icon={MessageSquare}
            title='No notes yet'
            hint='Start the conversation below.'
            className='py-6'
         />
      );
   }

   return (
      <ol aria-label='Conversation' className='flex flex-col gap-4'>
         {/* Oldest first so the conversation reads top-down towards the composer. */}
         {data.toReversed().map((note) => (
            <li key={note.id}>
               <article className='flex items-start gap-3'>
                  <Avatar className='size-8'>
                     {note.actorImage ? <AvatarImage src={note.actorImage} alt='' /> : null}
                     <AvatarFallback className='bg-primary/10 text-xs font-medium text-primary'>
                        {initials(note.actorName)}
                     </AvatarFallback>
                  </Avatar>
                  <div
                     className={cn(
                        'min-w-0 flex-1 rounded-xl border bg-card',
                        note.isPrivate && 'border-warning/30 bg-warning/5',
                     )}
                  >
                     <header
                        className={cn(
                           'flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5',
                           note.isPrivate && 'border-warning/20',
                        )}
                     >
                        <div className='flex min-w-0 items-center gap-2'>
                           <h3 className='truncate text-sm font-medium text-foreground'>
                              {note.actorName ?? 'Unknown'}
                           </h3>
                           {note.isPrivate ? (
                              <Badge
                                 variant='outline'
                                 className='gap-1 border-transparent bg-warning/10 text-warning ring-1 ring-warning/20 ring-inset'
                              >
                                 <Lock className='size-3' aria-hidden /> Private
                              </Badge>
                           ) : null}
                        </div>
                        <time
                           dateTime={note.createdAt.toISOString()}
                           className='text-xs text-muted-foreground tabular-nums'
                        >
                           {formatDate(note.createdAt)} · {format(note.createdAt, 'p')}
                        </time>
                     </header>
                     <p className='px-4 py-3 text-sm whitespace-pre-line wrap-break-word text-foreground'>
                        {note.body}
                     </p>
                  </div>
               </article>
            </li>
         ))}
      </ol>
   );
}
