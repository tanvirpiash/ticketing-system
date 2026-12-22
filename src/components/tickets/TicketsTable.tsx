'use client';
import { WaitingTime } from '@/components/WaitingTime';

import {
   type ColumnDef,
   getCoreRowModel,
   getFilteredRowModel,
   getPaginationRowModel,
   getSortedRowModel,
   type SortingState,
   useReactTable,
   type VisibilityState,
} from '@tanstack/react-table';
import { InboxIcon } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { SeverityBadge, StatusBadge } from '@/components/tickets/badges';
import { TICKET_COLUMN_IDS, type TicketColumnId } from '@/components/tickets/ticket-columns';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/format';
import { customerUrl, ticketUrl } from '@/lib/ticket-url';
import type { RouterOutputs } from '@/server/api/root';
import { ActionButtons } from '@/utils/ActionButtons';
import { ColumnFilter } from '@/utils/ColumnFilter';
import { CustomTable } from '@/utils/CustomTable';
import { DebouncedInput } from '@/utils/DebouncedInput';
import { fuzzyFilter } from '@/utils/fuzzy';

export type TicketRow = RouterOutputs['ticket']['list'][number];

const severityRank: Record<NonNullable<TicketRow['severityLevel']>, number> = {
   critical: 3,
   moderate: 2,
   mild: 1,
};

const text = (value: string | null | undefined) => value ?? '';

const dash = (value: string | null | undefined) =>
   value ? value : <span className='text-muted-foreground'>—</span>;

const columns: ColumnDef<TicketRow>[] = [
   {
      id: 'select',
      header: ({ table }) => (
         <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
            aria-label='Select all'
         />
      ),
      cell: ({ row }) => (
         <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked)}
            aria-label='Select row'
         />
      ),
      enableSorting: false,
      enableHiding: false,
      enableGlobalFilter: false,
   },
   {
      id: 'refNo',
      accessorKey: 'refNo',
      header: 'Ref No',
      meta: { label: 'Ref No', isFilterable: true },
      cell: ({ row }) => (
         <Link
            href={ticketUrl(row.original)}
            className='font-mono text-xs font-medium whitespace-nowrap text-primary underline-offset-4 hover:underline'
         >
            {row.original.refNo}
         </Link>
      ),
   },
   {
      id: 'customer',
      accessorFn: (row) => `${row.customerName} ${row.clientCode}:${row.branchCode}`,
      header: 'Customer',
      meta: { label: 'Customer', isFilterable: true },
      cell: ({ row }) => (
         <Link href={customerUrl(row.original)} className='group flex flex-col'>
            <span className='font-medium whitespace-nowrap text-foreground underline-offset-4 group-hover:text-primary group-hover:underline'>
               {row.original.customerName}
            </span>
            <span className='font-mono text-xs whitespace-nowrap text-muted-foreground'>
               {row.original.clientCode}:{row.original.branchCode}
            </span>
         </Link>
      ),
   },
   {
      id: 'description',
      accessorKey: 'description',
      header: 'Description',
      meta: { label: 'Description' },
      enableSorting: false,
      cell: ({ row }) => (
         <div className='max-w-60 truncate text-muted-foreground' title={row.original.description}>
            {row.original.description}
         </div>
      ),
   },
   {
      id: 'categoryName',
      accessorFn: (row) => text(row.categoryName),
      header: 'Category',
      meta: { label: 'Category', isFilterable: true },
      cell: ({ row }) => dash(row.original.categoryName),
   },
   {
      id: 'natureName',
      accessorFn: (row) => text(row.natureName),
      header: 'Nature',
      meta: { label: 'Nature', isFilterable: true },
      cell: ({ row }) => dash(row.original.natureName),
   },
   {
      id: 'typeName',
      accessorFn: (row) => text(row.typeName),
      header: 'Type',
      meta: { label: 'Type', isFilterable: true },
      cell: ({ row }) => dash(row.original.typeName),
   },
   {
      id: 'severity',
      accessorFn: (row) => text(row.severityName),
      header: 'Severity',
      meta: { label: 'Severity', isFilterable: true },
      sortingFn: (a, b) =>
         (a.original.severityLevel ? severityRank[a.original.severityLevel] : 0) -
         (b.original.severityLevel ? severityRank[b.original.severityLevel] : 0),
      cell: ({ row }) => (
         <SeverityBadge level={row.original.severityLevel} name={row.original.severityName} />
      ),
   },
   {
      id: 'status',
      accessorKey: 'status',
      header: 'Status',
      meta: { label: 'Status', isFilterable: true },
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
   },
   {
      id: 'teamName',
      accessorFn: (row) => text(row.teamName),
      header: 'Team',
      meta: { label: 'Team', isFilterable: true },
      cell: ({ row }) => <span className='whitespace-nowrap'>{dash(row.original.teamName)}</span>,
   },
   {
      id: 'assignees',
      accessorFn: (row) => text(row.assignees),
      header: 'Assignees',
      meta: { label: 'Assignees', isFilterable: true },
      cell: ({ row }) => dash(row.original.assignees),
   },
   {
      id: 'createdByName',
      accessorFn: (row) => text(row.createdByName),
      header: 'Created by',
      meta: { label: 'Created by', isFilterable: true },
      cell: ({ row }) => <span className='whitespace-nowrap'>{dash(row.original.createdByName)}</span>,
   },
   {
      id: 'createdAt',
      accessorFn: (row) => row.createdAt.getTime(),
      header: 'Created',
      meta: { label: 'Created', isFilterable: true },
      enableGlobalFilter: false,
      cell: ({ row }) => (
         <span className='whitespace-nowrap text-muted-foreground tabular-nums'>
            {formatDateTime(row.original.createdAt)}
         </span>
      ),
   },
   {
      id: 'waitingTime',
      accessorFn: (row) => (row.closedAt ?? new Date()).getTime() - row.createdAt.getTime(),
      header: 'Waiting time',
      meta: { label: 'Waiting time', isFilterable: true },
      enableGlobalFilter: false,
      cell: ({ row }) => (
         <span className='whitespace-nowrap tabular-nums'>
            <WaitingTime createdAt={row.original.createdAt} closedAt={row.original.closedAt} />
         </span>
      ),
   },
   {
      id: 'closedByName',
      accessorFn: (row) => text(row.closedByName),
      header: 'Closed by',
      meta: { label: 'Closed by', isFilterable: true },
      cell: ({ row }) => <span className='whitespace-nowrap'>{dash(row.original.closedByName)}</span>,
   },
   {
      id: 'closedAt',
      accessorFn: (row) => row.closedAt?.getTime() ?? 0,
      header: 'Closed at',
      meta: { label: 'Closed at', isFilterable: true },
      enableGlobalFilter: false,
      cell: ({ row }) => (
         <span className='whitespace-nowrap text-muted-foreground tabular-nums'>
            {row.original.closedAt ? formatDateTime(row.original.closedAt) : dash(null)}
         </span>
      ),
   },
];

function visibilityFor(visible: readonly TicketColumnId[] | undefined): VisibilityState {
   if (!visible) return {};
   return Object.fromEntries(TICKET_COLUMN_IDS.map((id) => [id, visible.includes(id)]));
}

export type TicketsTableProps = {
   rows: readonly TicketRow[] | undefined;
   /** Shows skeleton rows instead of the table. */
   isLoading?: boolean | undefined;
   /** Error message shown instead of the table. */
   error?: string | null | undefined;
   /** Columns visible initially (the user can toggle the others). Defaults to all. */
   defaultVisibleColumns?: readonly TicketColumnId[] | undefined;
   /** Shown when there are no rows at all. */
   emptyMessage?: React.ReactNode;
   /** Extra controls rendered in the toolbar, between the search box and the column menu. */
   toolbar?: React.ReactNode;
};

const EMPTY: TicketRow[] = [];

/** Ticket list with fuzzy search, sorting, column visibility, selection and pagination. */
export function TicketsTable({
   rows,
   isLoading,
   error,
   defaultVisibleColumns,
   emptyMessage = 'No tickets found.',
   toolbar,
}: TicketsTableProps) {
   const [sorting, setSorting] = React.useState<SortingState>([]);
   const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(() =>
      visibilityFor(defaultVisibleColumns),
   );
   const [rowSelection, setRowSelection] = React.useState({});
   const [globalFilter, setGlobalFilter] = React.useState('');
   const data = React.useMemo(() => (rows ? [...rows] : EMPTY), [rows]);

   // TanStack Table is known-incompatible with the React Compiler; the compiler skips this component.
   const table = useReactTable({
      data,
      columns,
      filterFns: { fuzzy: fuzzyFilter },
      globalFilterFn: 'fuzzy',
      getColumnCanGlobalFilter: () => true,
      getRowId: (row) => String(row.id),
      state: { sorting, columnVisibility, rowSelection, globalFilter },
      onSortingChange: setSorting,
      onColumnVisibilityChange: setColumnVisibility,
      onRowSelectionChange: setRowSelection,
      onGlobalFilterChange: setGlobalFilter,
      getCoreRowModel: getCoreRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      getSortedRowModel: getSortedRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
   });

   let body: React.ReactNode;
   if (isLoading) {
      body = (
         <div className='flex flex-col gap-2 p-4'>
            {Array.from({ length: 6 }, (_, i) => (
               <Skeleton key={`ticket-skeleton-${i}`} className='h-10 w-full rounded-lg' />
            ))}
         </div>
      );
   } else if (error) {
      body = (
         <div className='p-4'>
            <div className='rounded-lg border border-destructive/20 bg-destructive/10 p-6 text-center text-sm text-destructive'>
               {error}
            </div>
         </div>
      );
   } else if (data.length === 0) {
      body = (
         <div className='flex flex-col items-center gap-3 px-4 py-16 text-center'>
            <div className='flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'>
               <InboxIcon className='size-5' />
            </div>
            <p className='text-sm font-medium text-foreground'>{emptyMessage}</p>
         </div>
      );
   } else {
      body = (
         <>
            <div className='overflow-x-auto'>
               <CustomTable table={table} />
            </div>
            <div className='border-t px-4 py-3'>
               <ActionButtons table={table} />
            </div>
         </>
      );
   }

   return (
      <div className='w-full overflow-hidden rounded-xl border bg-card text-card-foreground'>
         <div className='flex flex-wrap items-center gap-2 border-b p-4'>
            <DebouncedInput
               value={globalFilter}
               onChange={(value) => setGlobalFilter(String(value))}
               placeholder='Search tickets...'
               debounce={300}
            />
            {toolbar}
            <div className='ml-auto'>
               <ColumnFilter table={table} />
            </div>
         </div>
         {body}
      </div>
   );
}

export default TicketsTable;
export type { TicketColumnId } from '@/components/tickets/ticket-columns';
