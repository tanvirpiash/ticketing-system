'use client';
import { cn } from '@/lib/utils';

import type { Column, Table } from '@tanstack/react-table';
import { ChevronDownIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuCheckboxItem,
   DropdownMenuContent,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** `meta.label`, else a string `header`, else the column id. */
export function getColumnLabel<TData>(column: Column<TData, unknown>): string {
   const { meta, header } = column.columnDef;
   if (meta?.label) return meta.label;
   if (typeof header === 'string') return header;
   return column.id;
}

type ColumnFilterProps<TData> = {
   table: Table<TData>;
   className?: string;
};

/** Column-visibility dropdown. */
export default function ColumnFilter<TData>({ table, className }: ColumnFilterProps<TData>) {
   const columns = table.getAllColumns().filter((column) => column.getCanHide());

   return (
      <div className={cn('flex items-center py-4', className)}>
         <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='outline' className='ml-auto' />}>
               Columns <ChevronDownIcon className='ml-2 h-4 w-4' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
               {columns.map((column) => (
                  <DropdownMenuCheckboxItem
                     key={column.id}
                     className='capitalize'
                     checked={column.getIsVisible()}
                     onCheckedChange={(checked) => column.toggleVisibility(checked)}
                  >
                     {getColumnLabel(column)}
                  </DropdownMenuCheckboxItem>
               ))}
            </DropdownMenuContent>
         </DropdownMenu>
      </div>
   );
}

export { ColumnFilter };
