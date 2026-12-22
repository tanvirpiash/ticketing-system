'use client';

import type { Table } from '@tanstack/react-table';
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PAGE_SIZES = [10, 20, 30, 40, 50] as const;
const pageSizeItems = PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }));

type ActionButtonsProps<TData> = {
   table: Table<TData>;
};

/** Pagination bar: selection count, rows-per-page select, "Page X of Y" and first/prev/next/last buttons. */
export function ActionButtons<TData>({ table }: ActionButtonsProps<TData>) {
   const { pageIndex, pageSize } = table.getState().pagination;
   const pageCount = Math.max(table.getPageCount(), 1);
   const canPrevious = table.getCanPreviousPage();
   const canNext = table.getCanNextPage();

   return (
      <nav
         aria-label='pagination'
         className='flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 text-sm'
      >
         <p className='text-muted-foreground tabular-nums'>
            {table.getSelectedRowModel().rows.length} of {table.getPrePaginationRowModel().rows.length} row(s)
            selected
         </p>
         <div className='flex flex-wrap items-center gap-x-6 gap-y-2'>
            <div className='flex items-center gap-2'>
               <span className='text-muted-foreground'>Rows per page</span>
               <Select
                  items={pageSizeItems}
                  value={String(pageSize)}
                  onValueChange={(next) => {
                     if (next) table.setPageSize(Number(next));
                  }}
               >
                  <SelectTrigger className='h-8 w-18' aria-label='Rows per page'>
                     <SelectValue placeholder='Page size' />
                  </SelectTrigger>
                  <SelectContent>
                     {pageSizeItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                           {item.label}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>
            <span className='font-medium text-foreground tabular-nums'>
               Page {Math.min(pageIndex + 1, pageCount)} of {pageCount}
            </span>
            <div className='flex items-center gap-1'>
               <Button
                  variant='outline'
                  size='sm'
                  className='hidden w-8 px-0 sm:inline-flex'
                  aria-label='First page'
                  disabled={!canPrevious}
                  onClick={() => table.firstPage()}
               >
                  <ChevronsLeftIcon className='size-4' />
               </Button>
               <Button
                  variant='outline'
                  size='sm'
                  className='w-8 px-0'
                  aria-label='Previous page'
                  disabled={!canPrevious}
                  onClick={() => table.previousPage()}
               >
                  <ChevronLeftIcon className='size-4' />
               </Button>
               <Button
                  variant='outline'
                  size='sm'
                  className='w-8 px-0'
                  aria-label='Next page'
                  disabled={!canNext}
                  onClick={() => table.nextPage()}
               >
                  <ChevronRightIcon className='size-4' />
               </Button>
               <Button
                  variant='outline'
                  size='sm'
                  className='hidden w-8 px-0 sm:inline-flex'
                  aria-label='Last page'
                  disabled={!canNext}
                  onClick={() => table.lastPage()}
               >
                  <ChevronsRightIcon className='size-4' />
               </Button>
            </div>
         </div>
      </nav>
   );
}

export default ActionButtons;
