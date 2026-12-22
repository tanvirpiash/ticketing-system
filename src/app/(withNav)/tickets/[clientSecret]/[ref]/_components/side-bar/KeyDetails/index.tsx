'use client';
import { WaitingTime } from '@/components/WaitingTime';

import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTicket } from '@/components/ticket/use-ticket';
import { SeverityBadge, StatusBadge } from '@/components/tickets/badges';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/format';
import { useTRPC } from '@/trpc/react';
import QuickEdit from './QuickEdit';

function Row({ label, children }: { label: string; children: ReactNode }) {
   return (
      <tr className='font-medium text-xs leading-6 border-b'>
         <td className='w-1/2 text-slate-400 pl-[10px] py-[12px] align-top'>{label}</td>
         <td className='w-1/2 pr-[10px] py-[12px]'>{children}</td>
      </tr>
   );
}

function Value({ children }: { children: ReactNode }) {
   return <Badge variant='outline'>{children ?? 'Not set'}</Badge>;
}

export default function KeyDetails() {
   const trpc = useTRPC();
   const ticket = useTicket();
   const editable = ticket.status === 'open';
   const severities = useQuery({ ...trpc.incidentSeverity.options.queryOptions(), enabled: editable });
   const natures = useQuery({ ...trpc.incidentNature.options.queryOptions(), enabled: editable });
   const types = useQuery({ ...trpc.incidentType.options.queryOptions(), enabled: editable });

   return (
      <section className='@container bg-white'>
         <table className='border-collapse w-full'>
            <tbody>
               <Row label='Reference No'>{ticket.refNo}</Row>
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
                           <span className='block text-slate-400'>by {ticket.closedByName}</span>
                        ) : null}
                     </Row>
                     {ticket.closeReason ? <Row label='Close Reason'>{ticket.closeReason}</Row> : null}
                  </>
               ) : null}
            </tbody>
         </table>
      </section>
   );
}
