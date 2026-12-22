import type { ColumnDef } from '@tanstack/react-table';
import type * as React from 'react';

import { ActiveBadge } from '@/components/tickets/badges';
import { formatDateTime } from '@/lib/format';

type StringKeys<TRow> = {
   [K in keyof TRow]-?: TRow[K] extends string | number | null | undefined ? K : never;
}[keyof TRow] &
   string;

/** Plain sortable text column for `row[key]` (null/empty shows a dash). */
export function textColumn<TRow>(
   key: StringKeys<TRow>,
   label: string,
   options: { cell?: (row: TRow) => React.ReactNode; className?: string } = {},
): ColumnDef<TRow> {
   return {
      id: key,
      accessorFn: (row) => row[key] ?? '',
      header: () => <span>{label}</span>,
      cell: ({ row }) => {
         if (options.cell) return options.cell(row.original);
         const value = row.original[key];
         return value === null || value === undefined || value === '' ? (
            <span className='text-muted-foreground'>—</span>
         ) : (
            <span className={options.className}>{String(value)}</span>
         );
      },
      meta: { label, isFilterable: true },
   };
}

/** Active / Inactive badge for `row.isActive`. */
export function statusColumn<TRow extends { isActive: boolean }>(): ColumnDef<TRow> {
   return {
      id: 'isActive',
      accessorFn: (row) => (row.isActive ? 'Active' : 'Inactive'),
      header: () => <span>Status</span>,
      cell: ({ row }) => <ActiveBadge active={row.original.isActive} />,
      meta: { label: 'Status', isFilterable: true },
   };
}

export type AuditFields = {
   createdAt: Date;
   updatedAt: Date;
   createdByName: string | null;
   updatedByName: string | null;
};

function nameColumn<TRow extends AuditFields>(
   key: 'createdByName' | 'updatedByName',
   label: string,
): ColumnDef<TRow> {
   return {
      id: key,
      accessorFn: (row) => row[key] ?? '',
      header: () => <span>{label}</span>,
      cell: ({ row }) => row.original[key] ?? <span className='text-muted-foreground'>—</span>,
      meta: { label, isFilterable: true },
   };
}

/** Created by / at and updated by / at columns. */
export function auditColumns<TRow extends AuditFields>(): ColumnDef<TRow>[] {
   return [
      nameColumn<TRow>('createdByName', 'Created by'),
      {
         id: 'createdAt',
         accessorFn: (row) => row.createdAt.getTime(),
         header: () => <span>Created at</span>,
         cell: ({ row }) => (
            <span className='whitespace-nowrap'>{formatDateTime(row.original.createdAt)}</span>
         ),
         meta: { label: 'Created at', isFilterable: true },
      },
      nameColumn<TRow>('updatedByName', 'Updated by'),
      {
         id: 'updatedAt',
         accessorFn: (row) => row.updatedAt.getTime(),
         header: () => <span>Updated at</span>,
         cell: ({ row }) => (
            <span className='whitespace-nowrap'>{formatDateTime(row.original.updatedAt)}</span>
         ),
         meta: { label: 'Updated at', isFilterable: true },
      },
   ];
}

/** Column ids from `auditColumns` (handy for `initialHidden`). */
export const AUDIT_COLUMN_IDS = ['createdByName', 'createdAt', 'updatedByName', 'updatedAt'] as const;
