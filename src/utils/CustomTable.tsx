'use client';

import { flexRender, type SortDirection, type Table as TanstackTable } from '@tanstack/react-table';
import type * as React from 'react';
import { BsSortAlphaDown, BsSortAlphaDownAlt } from 'react-icons/bs';
import { MdOutlineSortByAlpha } from 'react-icons/md';

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const sortIcons: Record<SortDirection, React.ReactNode> = {
   asc: <BsSortAlphaDown />,
   desc: <BsSortAlphaDownAlt />,
};

type CustomTableProps<TData> = {
   table: TanstackTable<TData>;
};

/**
 * Renders a TanStack table. Column options are read from `columnDef.meta`:
 * `isFilterable` (header becomes a sort toggle) and `isSticky` (stick to the right edge).
 */
export default function CustomTable<TData>({ table }: CustomTableProps<TData>) {
   const rows = table.getRowModel().rows;

   return (
      <div className='rounded-md border'>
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
                                 'overflow-hidden bg-header-bg whitespace-nowrap',
                                 meta?.isSticky && 'sticky top-0 right-0',
                              )}
                           >
                              {meta?.isFilterable ? (
                                 <Button
                                    variant='ghost'
                                    className='gap-2 text-black'
                                    onClick={header.column.getToggleSortingHandler()}
                                 >
                                    {content}
                                    {header.column.id !== 'action' &&
                                       (sorted ? sortIcons[sorted] : <MdOutlineSortByAlpha />)}
                                 </Button>
                              ) : (
                                 <div className='text-black'>{content}</div>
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
                                 cell.column.columnDef.meta?.isSticky && 'sticky top-0 right-0 bg-white',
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
                        className='h-24 text-center'
                     >
                        No results.
                     </TableCell>
                  </TableRow>
               )}
            </TableBody>
         </Table>
      </div>
   );
}

export { CustomTable };
