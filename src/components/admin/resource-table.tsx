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
import { Loader2Icon, SearchIcon, TriangleAlertIcon } from 'lucide-react';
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
         <div className='flex flex-wrap items-center justify-between gap-2 px-5 py-3'>
            <div className='flex flex-wrap items-center gap-2'>
               <div className='relative w-full sm:w-64'>
                  <SearchIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
                  <DebouncedInput
                     value={globalFilter}
                     onChange={(value) => setGlobalFilter(String(value))}
                     className='max-w-none pl-9'
                     aria-label='Search'
                  />
               </div>
               {toolbar}
            </div>
            <ColumnFilter table={table} />
         </div>
         <div className='flex flex-col border-t border-border'>
            {error ? (
               <div className='flex flex-col items-center gap-2 px-5 py-12 text-center'>
                  <span className='flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
                     <TriangleAlertIcon className='size-5' />
                  </span>
                  <p className='text-sm font-medium text-foreground'>Failed to load</p>
                  <p className='text-sm text-muted-foreground'>{error.message}</p>
               </div>
            ) : isLoading ? (
               <div className='flex items-center justify-center gap-2 px-5 py-12 text-sm text-muted-foreground'>
                  <Loader2Icon className='size-4 animate-spin' />
                  Loading…
               </div>
            ) : (
               // CustomTable draws its own rounded border; the surrounding card provides it here.
               <div className='flex overflow-x-auto [&>div]:flex-1'>
                  <CustomTable table={table} />
               </div>
            )}
            <div className='border-t border-border py-3'>
               <ActionButtons table={table} />
            </div>
         </div>
      </>
   );
}
