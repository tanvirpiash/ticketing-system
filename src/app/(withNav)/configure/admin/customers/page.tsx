'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { ServerIcon } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import { statusColumn, textColumn } from '@/components/admin/columns';
import { CrudPage } from '@/components/admin/crud-page';
import type { FieldDef } from '@/components/admin/resource-form-sheet';
import { formatDateTime } from '@/lib/format';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

import { CustomerServicesSheet } from './_components/CustomerServicesSheet';

type Row = RouterOutputs['customer']['list'][number];

const schema = z.object({
   clientCode: z.string().trim().min(1, 'Client code is required'),
   branchCode: z.string().trim().min(1, 'Branch code is required'),
   name: z.string().trim().min(1, 'Name is required'),
   headOfficeName: z.string(),
   categoryId: z.string(),
   businessType: z.string(),
   branchGroup: z.string(),
   phone: z.string(),
   email: z.union([z.email('Enter a valid email'), z.literal('')]),
   address: z.string(),
   addressCode: z.string(),
   p2pAddress: z.string(),
   contactPersonName: z.string(),
   notes: z.string(),
   isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

const emptyValues: Values = {
   clientCode: '',
   branchCode: '',
   name: '',
   headOfficeName: '',
   categoryId: '',
   businessType: '',
   branchGroup: '',
   phone: '',
   email: '',
   address: '',
   addressCode: '',
   p2pAddress: '',
   contactPersonName: '',
   notes: '',
   isActive: true,
};

function toValues(row: Row): Values {
   return {
      clientCode: row.clientCode,
      branchCode: row.branchCode,
      name: row.name,
      headOfficeName: row.headOfficeName ?? '',
      categoryId: row.categoryId === null ? '' : String(row.categoryId),
      businessType: row.businessType ?? '',
      branchGroup: row.branchGroup ?? '',
      phone: row.phone ?? '',
      email: row.email ?? '',
      address: row.address ?? '',
      addressCode: row.addressCode ?? '',
      p2pAddress: row.p2pAddress ?? '',
      contactPersonName: row.contactPersonName ?? '',
      notes: row.notes ?? '',
      isActive: row.isActive,
   };
}

const columns: ColumnDef<Row>[] = [
   textColumn<Row>('clientCode', 'Client code', { className: 'font-medium' }),
   textColumn<Row>('branchCode', 'Branch code'),
   textColumn<Row>('name', 'Name'),
   textColumn<Row>('headOfficeName', 'Head office'),
   textColumn<Row>('categoryName', 'Category'),
   textColumn<Row>('businessType', 'Business type'),
   textColumn<Row>('branchGroup', 'Branch group'),
   textColumn<Row>('phone', 'Phone'),
   textColumn<Row>('email', 'Email'),
   textColumn<Row>('contactPersonName', 'Contact person'),
   textColumn<Row>('address', 'Address'),
   textColumn<Row>('addressCode', 'Address code'),
   textColumn<Row>('p2pAddress', 'P2P address'),
   textColumn<Row>('notes', 'Notes'),
   statusColumn<Row>(),
   {
      id: 'createdAt',
      accessorFn: (row) => row.createdAt.getTime(),
      header: () => <span>Created at</span>,
      cell: ({ row }) => <span className='whitespace-nowrap'>{formatDateTime(row.original.createdAt)}</span>,
      meta: { label: 'Created at', isFilterable: true },
   },
];

export default function CustomersPage() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const invalidate = () => qc.invalidateQueries({ queryKey: trpc.customer.pathKey() });

   const list = useQuery(trpc.customer.list.queryOptions());
   const categories = useQuery(trpc.customerCategory.options.queryOptions());
   const create = useMutation(trpc.customer.create.mutationOptions({ onSuccess: invalidate }));
   const update = useMutation(trpc.customer.update.mutationOptions({ onSuccess: invalidate }));
   const remove = useMutation(trpc.customer.delete.mutationOptions({ onSuccess: invalidate }));

   const [servicesFor, setServicesFor] = React.useState<Row | null>(null);
   const [servicesOpen, setServicesOpen] = React.useState(false);

   const rowActions = React.useCallback(
      (row: Row) => (
         <button
            type='button'
            className='rounded border border-border-color p-1'
            aria-label='Services'
            title='Services'
            onClick={() => {
               setServicesFor(row);
               setServicesOpen(true);
            }}
         >
            <ServerIcon size={18} className='text-slate-600' />
         </button>
      ),
      [],
   );

   const fields: FieldDef<Values>[] = [
      { kind: 'text', name: 'clientCode', label: 'Client code', placeholder: 'e.g. C1001' },
      { kind: 'text', name: 'branchCode', label: 'Branch code', placeholder: 'e.g. 001' },
      { kind: 'text', name: 'name', label: 'Customer name' },
      { kind: 'text', name: 'headOfficeName', label: 'Head office name' },
      {
         kind: 'select',
         name: 'categoryId',
         label: 'Category',
         placeholder: 'Select category',
         options: (categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name })),
         loading: categories.isPending,
      },
      { kind: 'text', name: 'businessType', label: 'Business type' },
      { kind: 'text', name: 'branchGroup', label: 'Branch group' },
      { kind: 'text', name: 'phone', label: 'Phone', type: 'tel' },
      { kind: 'text', name: 'email', label: 'Email', type: 'email' },
      { kind: 'text', name: 'contactPersonName', label: 'Contact person' },
      { kind: 'textarea', name: 'address', label: 'Address' },
      { kind: 'text', name: 'addressCode', label: 'Address code' },
      { kind: 'text', name: 'p2pAddress', label: 'P2P address' },
      { kind: 'textarea', name: 'notes', label: 'Notes' },
      {
         kind: 'checkbox',
         name: 'isActive',
         label: 'Active',
         description: 'Inactive customers are hidden from search.',
      },
   ];

   return (
      <>
         <CrudPage<Row, Values>
            title='Customers'
            entityName='Customer'
            rows={list.data}
            isLoading={list.isPending}
            error={list.error}
            columns={columns}
            initialHidden={['headOfficeName', 'branchGroup', 'addressCode', 'p2pAddress', 'notes', 'address']}
            getRowId={(row) => String(row.id)}
            rowLabel={(row) => `${row.name} (${row.clientCode}:${row.branchCode})`}
            form={{ schema, fields, emptyValues, toValues }}
            onCreate={(values) => create.mutateAsync(values)}
            onUpdate={(row, values) => update.mutateAsync({ id: row.id, ...values })}
            onDelete={(row) => remove.mutateAsync({ id: row.id })}
            rowActions={rowActions}
         />
         {servicesFor ? (
            <CustomerServicesSheet
               customer={servicesFor}
               open={servicesOpen}
               onOpenChange={setServicesOpen}
            />
         ) : null}
      </>
   );
}
