'use client';

import {
   type ColumnDef,
   getCoreRowModel,
   getFilteredRowModel,
   getPaginationRowModel,
   getSortedRowModel,
   type RowSelectionState,
   type SortingState,
   useReactTable,
   type VisibilityState,
} from '@tanstack/react-table';
import * as React from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import { ActionButtons } from '@/utils/ActionButtons';
import { ColumnFilter } from '@/utils/ColumnFilter';
import { CustomTable } from '@/utils/CustomTable';
import { DebouncedInput } from '@/utils/DebouncedInput';
import { fuzzyFilter } from '@/utils/fuzzy';

export type ResourceTableProps<TRow> = {
   data: readonly TRow[] | undefined;
   columns: ColumnDef<TRow>[];
   /** Stable row id (defaults to the row index). */
   getRowId?: (row: TRow) => string;
   isLoading?: boolean;
   error?: { message: string } | null;
   /** Columns hidden initially (still toggleable in the column menu). */
   initialHidden?: readonly string[];
   /** Extra controls rendered next to the search box. */
   toolbar?: React.ReactNode;
};

const EMPTY: never[] = [];

function selectColumn<TRow>(): ColumnDef<TRow> {
   return {
      id: 'select',
      header: ({ table }) => (
         <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
            aria-label='Select all'
         />
      ),
      cell: ({ row }) => (
         <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(value)}
            aria-label='Select row'
         />
      ),
      enableSorting: false,
      enableHiding: false,
   };
}

/** Client-side table with global fuzzy search, column visibility, sorting, pagination and row selection. */
export function ResourceTable<TRow>({
   data,
   columns,
   getRowId,
   isLoading = false,
   error,
   initialHidden,
   toolbar,
}: ResourceTableProps<TRow>) {
   const [globalFilter, setGlobalFilter] = React.useState('');
   const [sorting, setSorting] = React.useState<SortingState>([]);
   const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
   const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(() =>
      Object.fromEntries((initialHidden ?? []).map((id) => [id, false])),
   );

   const allColumns = React.useMemo(() => [selectColumn<TRow>(), ...columns], [columns]);
   const rows = React.useMemo(() => (data ? [...data] : EMPTY), [data]);

   const table = useReactTable<TRow>({
      data: rows,
      columns: allColumns,
      ...(getRowId ? { getRowId: (row: TRow) => getRowId(row) } : {}),
      filterFns: { fuzzy: fuzzyFilter },
      globalFilterFn: fuzzyFilter,
      getCoreRowModel: getCoreRowModel(),
      getFilteredRowModel: getFilteredRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      getSortedRowModel: getSortedRowModel(),
      onGlobalFilterChange: setGlobalFilter,
      onSortingChange: setSorting,
      onRowSelectionChange: setRowSelection,
      onColumnVisibilityChange: setColumnVisibility,
      autoResetPageIndex: false,
      state: { globalFilter, sorting, rowSelection, columnVisibility },
   });

   return (
      <>
         <div className='flex items-center justify-between gap-2 p-2'>
            <div className='flex items-center gap-2'>
               <DebouncedInput value={globalFilter} onChange={(value) => setGlobalFilter(String(value))} />
               {toolbar}
            </div>
            <ColumnFilter table={table} />
         </div>
         <div className='flex flex-col'>
            {error ? (
               <p className='px-2 py-6 text-sm text-red-600'>Failed to load: {error.message}</p>
            ) : isLoading ? (
               <p className='px-2 py-6 text-sm text-slate-500'>Loading…</p>
            ) : (
               <div className='flex overflow-x-auto'>
                  <CustomTable table={table} />
               </div>
            )}
            <div className='p-2' />
            <ActionButtons table={table} />
            <div className='p-2' />
         </div>
      </>
   );
}
