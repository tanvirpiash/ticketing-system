'use client';

import * as React from 'react';
import type { Table } from '@tanstack/react-table';

import { Input } from '@/components/ui/input';
import {
   Pagination,
   PaginationContent,
   PaginationItem,
   PaginationLink,
   PaginationNext,
   PaginationPrevious,
} from '@/components/ui/pagination';
import {
   Select,
   SelectContent,
   SelectGroup,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from '@/components/ui/select';

const PAGE_SIZES = [10, 20, 30, 40, 50] as const;
const pageSizeItems = PAGE_SIZES.map((size) => ({ value: String(size), label: `${size}/page` }));

type ActionButtonsProps<TData> = {
   table: Table<TData>;
};

/** Selection count, page links, page-size select and go-to-page input. */
export function ActionButtons<TData>({ table }: ActionButtonsProps<TData>) {
   const goToId = React.useId();
   const { pageIndex, pageSize } = table.getState().pagination;
   const pageCount = table.getPageCount();
   const canPrevious = table.getCanPreviousPage();
   const canNext = table.getCanNextPage();

   return (
      <div className='px-4'>
         <Pagination className='items-center gap-3'>
            <div className='flex-1 text-sm text-slate-500'>
               {table.getSelectedRowModel().rows.length} of {table.getPrePaginationRowModel().rows.length}{' '}
               row(s) selected.
            </div>
            <PaginationContent>
               <PaginationItem>
                  <PaginationPrevious disabled={!canPrevious} onClick={() => table.previousPage()} />
               </PaginationItem>
               {Array.from({ length: Math.max(pageCount, 0) }, (_, index) => (
                  <PaginationItem key={`pagination-item-${index + 1}`}>
                     <PaginationLink
                        isActive={pageIndex === index}
                        className={pageIndex === index ? 'hover:cursor-not-allowed' : undefined}
                        onClick={() => table.setPageIndex(index)}
                     >
                        {index + 1}
                     </PaginationLink>
                  </PaginationItem>
               ))}
               <PaginationItem>
                  <PaginationNext disabled={!canNext} onClick={() => table.nextPage()} />
               </PaginationItem>
            </PaginationContent>
            <Select
               items={pageSizeItems}
               value={String(pageSize)}
               onValueChange={(next) => {
                  if (next) table.setPageSize(Number(next));
               }}
            >
               <SelectTrigger className='w-fit' aria-label='Rows per page'>
                  <SelectValue placeholder='Page Size' />
               </SelectTrigger>
               <SelectContent>
                  <SelectGroup>
                     {pageSizeItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                           {item.label}
                        </SelectItem>
                     ))}
                  </SelectGroup>
               </SelectContent>
            </Select>
            <label htmlFor={goToId} className='flex items-center gap-1'>
               Go-to
               <Input
                  id={goToId}
                  type='number'
                  min={1}
                  max={Math.max(pageCount, 1)}
                  defaultValue={pageIndex + 1}
                  onChange={(event) => {
                     const page = event.target.value ? Number(event.target.value) - 1 : 0;
                     table.setPageIndex(page);
                  }}
                  className='w-16'
               />
            </label>
         </Pagination>
      </div>
   );
}

export default ActionButtons;
