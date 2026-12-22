'use client';
import { cn } from '@/lib/utils';

import type { Column, Table } from '@tanstack/react-table';
import { Settings2Icon } from 'lucide-react';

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
      <div className={cn('flex items-center', className)}>
         <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='outline' className='ml-auto' />}>
               <Settings2Icon className='size-4 text-muted-foreground' />
               Columns
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='min-w-44'>
               {columns.map((column) => (
                  <DropdownMenuCheckboxItem
                     key={column.id}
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
