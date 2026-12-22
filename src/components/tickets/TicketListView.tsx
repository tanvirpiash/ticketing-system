'use client';

import { useQuery } from '@tanstack/react-query';

import { OPEN_TICKET_COLUMNS, type TicketColumnId } from '@/components/tickets/ticket-columns';
import { TicketsTable } from '@/components/tickets/TicketsTable';
import { PageHeader } from '@/components/page-header';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { RouterInputs } from '@/server/api/root';
import { parseLiteral, useUrlState } from '@/hooks/use-url-state';
import { useTRPC } from '@/trpc/react';

export type TicketScope = NonNullable<RouterInputs['ticket']['list']['scope']>;

const RANGES = ['today', 'all'] as const;
const SEVERITIES = ['critical', 'moderate', 'mild'] as const;
const STATUSES = ['open', 'closed'] as const;
const URL_SCOPES = ['team', 'unassigned', 'all'] as const;
type UrlScope = (typeof URL_SCOPES)[number];

const ANY = 'any';

const severityItems = [
   { value: ANY, label: 'All severities' },
   { value: 'critical', label: 'Critical' },
   { value: 'moderate', label: 'Moderate' },
   { value: 'mild', label: 'Mild' },
];

const statusItems = [
   { value: ANY, label: 'Any status' },
   { value: 'open', label: 'Open' },
   { value: 'closed', label: 'Closed' },
];

const scopeItems: { value: UrlScope; label: string }[] = [
   { value: 'team', label: 'My team' },
   { value: 'unassigned', label: 'Unassigned' },
   { value: 'all', label: 'All tickets' },
];

const scopeTitles: Record<UrlScope, string> = {
   team: 'Team tickets',
   unassigned: 'Unassigned tickets',
   all: 'All tickets',
};

const isUrlScope = (value: string): value is UrlScope => (URL_SCOPES as readonly string[]).includes(value);

function pick<T extends string>(values: readonly T[], value: string): T | null {
   return (values as readonly string[]).includes(value) ? (value as T) : null;
}

export type TicketListViewProps = {
   /**
    * Fixed scope of the list (e.g. 'assignedToMe'). Use `'url'` to read the scope from the
    * `?scope=` search param ('team' | 'unassigned' | 'all', default 'team') and show a scope select.
    */
   scope: Exclude<TicketScope, UrlScope> | 'url';
   /** Page heading. Ignored for `scope='url'` (derived from the selected scope). */
   title?: string;
   /** Line under the heading. */
   description?: string;
   /** Columns visible initially. Defaults to `OPEN_TICKET_COLUMNS`. */
   defaultVisibleColumns?: readonly TicketColumnId[];
};

/**
 * Ticket list page body. URL params: `range` ('today'|'all'), `severity`
 * ('critical'|'moderate'|'mild'), `status` ('open'|'closed') and, with `scope='url'`, `scope`.
 */
export function TicketListView({
   scope: scopeProp,
   title,
   description,
   defaultVisibleColumns = OPEN_TICKET_COLUMNS,
}: TicketListViewProps) {
   const trpc = useTRPC();
   const [searchParams, setParams] = useUrlState();
   const params = {
      range: parseLiteral(RANGES, searchParams.get('range')) ?? 'all',
      severity: parseLiteral(SEVERITIES, searchParams.get('severity')),
      status: parseLiteral(STATUSES, searchParams.get('status')),
      scope: parseLiteral(URL_SCOPES, searchParams.get('scope')) ?? 'team',
   };

   const fromUrl = scopeProp === 'url';
   const scope: TicketScope = fromUrl ? params.scope : scopeProp;

   const list = useQuery(
      trpc.ticket.list.queryOptions({
         scope,
         range: params.range,
         ...(params.severity ? { severityLevel: params.severity } : {}),
         ...(params.status ? { status: params.status } : {}),
      }),
   );
   const myTeam = useQuery({ ...trpc.team.mine.queryOptions(), enabled: scope === 'team' });

   const heading = fromUrl ? scopeTitles[params.scope] : (title ?? 'Tickets');
   const noTeam = scope === 'team' && myTeam.isSuccess && myTeam.data === null;

   const toolbar = (
      <>
         <fieldset className='inline-flex h-9 items-center rounded-lg bg-muted p-1' aria-label='Date range'>
            {RANGES.map((range) => {
               const active = params.range === range;
               return (
                  <button
                     key={range}
                     type='button'
                     aria-pressed={active}
                     className={cn(
                        'inline-flex h-7 items-center rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden',
                        active
                           ? 'bg-card text-foreground shadow-sm'
                           : 'text-muted-foreground hover:text-foreground',
                     )}
                     onClick={() => void setParams({ range: range === 'all' ? null : range })}
                  >
                     {range === 'today' ? 'Today' : 'All'}
                  </button>
               );
            })}
         </fieldset>
         <Select
            items={severityItems}
            value={params.severity ?? ANY}
            onValueChange={(value) => void setParams({ severity: pick(SEVERITIES, value) })}
         >
            <SelectTrigger className='w-40' aria-label='Severity'>
               <SelectValue placeholder='Severity' />
            </SelectTrigger>
            <SelectContent>
               {severityItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                     {item.label}
                  </SelectItem>
               ))}
            </SelectContent>
         </Select>
         <Select
            items={statusItems}
            value={params.status ?? ANY}
            onValueChange={(value) => void setParams({ status: pick(STATUSES, value) })}
         >
            <SelectTrigger className='w-36' aria-label='Status'>
               <SelectValue placeholder='Status' />
            </SelectTrigger>
            <SelectContent>
               {statusItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                     {item.label}
                  </SelectItem>
               ))}
            </SelectContent>
         </Select>
         {fromUrl && (
            <Select
               items={scopeItems}
               value={params.scope}
               onValueChange={(value) => {
                  if (isUrlScope(value)) void setParams({ scope: value === 'team' ? null : value });
               }}
            >
               <SelectTrigger className='w-40' aria-label='Scope'>
                  <SelectValue placeholder='Scope' />
               </SelectTrigger>
               <SelectContent>
                  {scopeItems.map((item) => (
                     <SelectItem key={item.value} value={item.value}>
                        {item.label}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         )}
      </>
   );

   return (
      <div className='flex w-full flex-col gap-6'>
         <PageHeader
            eyebrow='Tickets'
            title={
               <span className='flex flex-wrap items-center gap-2'>
                  {heading}
                  {scope === 'team' && myTeam.data && (
                     <span className='rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'>
                        {myTeam.data.name}
                     </span>
                  )}
               </span>
            }
            description={description}
         >
            {noTeam && (
               <p className='rounded-lg border border-warning/20 bg-warning/10 px-3 py-2 text-sm text-warning'>
                  You are not in a team yet. Ask an admin to add you to a team, or switch the scope to see
                  other tickets.
               </p>
            )}
         </PageHeader>
         <TicketsTable
            rows={list.data}
            isLoading={list.isPending}
            error={list.error?.message}
            defaultVisibleColumns={defaultVisibleColumns}
            toolbar={toolbar}
            emptyMessage={noTeam ? 'You are not in a team yet.' : 'No tickets found.'}
         />
      </div>
   );
}

export default TicketListView;
