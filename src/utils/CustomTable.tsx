'use client';

import { flexRender, type SortDirection, type Table as TanstackTable } from '@tanstack/react-table';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react';
import type * as React from 'react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const sortIcons: Record<SortDirection, React.ReactNode> = {
   asc: <ArrowUpIcon className='size-3.5 text-foreground' />,
   desc: <ArrowDownIcon className='size-3.5 text-foreground' />,
};

type CustomTableProps<TData> = {
   table: TanstackTable<TData>;
};

/**
 * Renders a TanStack table. Column options are read from `columnDef.meta`:
 * `isFilterable` (header becomes a sort toggle) and `isSticky` (stick to the right edge).
 * Borderless: the surrounding card provides the frame.
 */
export default function CustomTable<TData>({ table }: CustomTableProps<TData>) {
   const rows = table.getRowModel().rows;

   return (
      <Table className='min-w-full table-auto border-collapse'>
         <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
               <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                     const { meta } = header.column.columnDef;
                     const content = header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext());
                     const sorted = header.column.getIsSorted();

                     return (
                        <TableHead
                           key={header.id}
                           colSpan={header.colSpan}
                           className={cn(
                              'overflow-hidden whitespace-nowrap',
                              meta?.isSticky && 'sticky top-0 right-0 bg-muted',
                           )}
                        >
                           {meta?.isFilterable ? (
                              <button
                                 type='button'
                                 className='group -mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-hidden'
                                 onClick={header.column.getToggleSortingHandler()}
                              >
                                 {content}
                                 {header.column.id !== 'action' &&
                                    (sorted ? (
                                       sortIcons[sorted]
                                    ) : (
                                       <ArrowUpDownIcon className='size-3.5 text-muted-foreground/50 group-hover:text-muted-foreground' />
                                    ))}
                              </button>
                           ) : (
                              content
                           )}
                        </TableHead>
                     );
                  })}
               </TableRow>
            ))}
         </TableHeader>
         <TableBody>
            {rows.length ? (
               rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
                     {row.getVisibleCells().map((cell) => (
                        <TableCell
                           key={cell.id}
                           className={cn(
                              cell.column.columnDef.meta?.isSticky && 'sticky top-0 right-0 bg-card',
                           )}
                        >
                           {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                     ))}
                  </TableRow>
               ))
            ) : (
               <TableRow>
                  <TableCell
                     colSpan={table.getVisibleLeafColumns().length || 1}
                     className='h-24 text-center text-sm text-muted-foreground'
                  >
                     No results.
                  </TableCell>
               </TableRow>
            )}
         </TableBody>
      </Table>
   );
}

export { CustomTable };
