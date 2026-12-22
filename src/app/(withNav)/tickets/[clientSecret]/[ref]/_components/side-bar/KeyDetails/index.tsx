'use client';

import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTicket } from '@/components/ticket/use-ticket';
import { WaitingTime } from '@/components/WaitingTime';
import { SeverityBadge, StatusBadge } from '@/components/tickets/badges';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/format';
import { useTRPC } from '@/trpc/react';
import QuickEdit from './QuickEdit';

function Row({ label, children }: { label: string; children: ReactNode }) {
   return (
      <div className='grid min-h-11 grid-cols-5 items-center gap-3 px-5 py-2'>
         <dt className='col-span-2 text-xs font-medium text-muted-foreground'>{label}</dt>
         <dd className='col-span-3 min-w-0 text-sm text-foreground'>{children}</dd>
      </div>
   );
}

function Value({ children }: { children: ReactNode }) {
   return children ? (
      <Badge variant='secondary'>{children}</Badge>
   ) : (
      <span className='text-muted-foreground'>Not set</span>
   );
}

export default function KeyDetails() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const editable = ticket.status === 'open';
   const severities = useQuery({ ...trpc.incidentSeverity.options.queryOptions(), enabled: editable });
   const natures = useQuery({ ...trpc.incidentNature.options.queryOptions(), enabled: editable });
   const types = useQuery({ ...trpc.incidentType.options.queryOptions(), enabled: editable });

   return (
      <section aria-label='Ticket details' className='border-t border-border'>
         <dl className='divide-y divide-border'>
            <Row label='Reference No'>
               <span className='font-mono text-xs'>{ticket.refNo}</span>
            </Row>
            <Row label='Status'>
               <StatusBadge status={ticket.status} />
            </Row>
            <Row label='Team'>{ticket.teamName ?? 'Unassigned'}</Row>
            <Row label='Severity'>
               <QuickEdit ticket={ticket} field='severityId' label='Severity' options={severities.data}>
                  {ticket.severityLevel ? (
                     <SeverityBadge level={ticket.severityLevel} name={ticket.severityName} />
                  ) : (
                     <Value>{ticket.severityName}</Value>
                  )}
               </QuickEdit>
            </Row>
            <Row label='Incident Nature'>
               <QuickEdit ticket={ticket} field='natureId' label='Incident Nature' options={natures.data}>
                  <Value>{ticket.natureName}</Value>
               </QuickEdit>
            </Row>
            <Row label='Incident Type'>
               <QuickEdit ticket={ticket} field='typeId' label='Incident Type' options={types.data}>
                  <Value>{ticket.typeName}</Value>
               </QuickEdit>
            </Row>
            <Row label='Open Date'>{formatDateTime(ticket.createdAt)}</Row>
            <Row label={ticket.closedAt ? 'Resolution Time' : 'Waiting Time'}>
               <WaitingTime createdAt={ticket.createdAt} closedAt={ticket.closedAt} />
            </Row>
            {ticket.status === 'closed' ? (
               <>
                  <Row label='Closed'>
                     {formatDateTime(ticket.closedAt)}
                     {ticket.closedByName ? (
                        <span className='block text-xs text-muted-foreground'>by {ticket.closedByName}</span>
                     ) : null}
                  </Row>
                  {ticket.closeReason ? (
                     <Row label='Close Reason'>
                        <span className='whitespace-pre-line'>{ticket.closeReason}</span>
                     </Row>
                  ) : null}
               </>
            ) : null}
         </dl>
      </section>
   );
}
