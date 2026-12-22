'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { auditColumns, statusColumn, textColumn } from '@/components/admin/columns';
import { CrudPage } from '@/components/admin/crud-page';
import type { FieldDef } from '@/components/admin/resource-form-sheet';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

type Row = RouterOutputs['team']['list'][number];

const schema = z.object({
   name: z.string().trim().min(1, 'Team name is required').max(200),
   email: z.union([z.email('Enter a valid email'), z.literal('')]),
   description: z.string(),
   sourceEntityId: z.string(),
   notes: z.string(),
   isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

const columns = [
   textColumn<Row>('id', 'ID'),
   textColumn<Row>('name', 'Team name', { className: 'font-medium' }),
   textColumn<Row>('email', 'Email'),
   textColumn<Row>('description', 'Description'),
   textColumn<Row>('sourceEntityName', 'Source entity'),
   textColumn<Row>('notes', 'Notes'),
   statusColumn<Row>(),
   ...auditColumns<Row>(),
];

export default function TeamInformationSetupPage() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const invalidate = () => qc.invalidateQueries({ queryKey: trpc.team.pathKey() });

   const list = useQuery(trpc.team.list.queryOptions());
   const sourceEntities = useQuery(trpc.sourceEntity.options.queryOptions());
   const create = useMutation(trpc.team.create.mutationOptions({ onSuccess: invalidate }));
   const update = useMutation(trpc.team.update.mutationOptions({ onSuccess: invalidate }));
   const remove = useMutation(trpc.team.delete.mutationOptions({ onSuccess: invalidate }));

   const fields: FieldDef<Values>[] = [
      { kind: 'text', name: 'name', label: 'Team name', placeholder: 'Type team name here' },
      { kind: 'text', name: 'email', label: 'Team email', type: 'email', placeholder: 'team@example.com' },
      { kind: 'textarea', name: 'description', label: 'Description' },
      {
         kind: 'select',
         name: 'sourceEntityId',
         label: 'Source entity',
         placeholder: 'Select source entity',
         options: (sourceEntities.data ?? []).map((o) => ({ value: String(o.id), label: o.name })),
         loading: sourceEntities.isPending,
      },
      { kind: 'textarea', name: 'notes', label: 'Notes' },
      {
         kind: 'checkbox',
         name: 'isActive',
         label: 'Active',
         description: 'Inactive teams are hidden from pickers.',
      },
   ];

   return (
      <CrudPage<Row, Values>
         title='Team Information Setup'
         entityName='Team'
         rows={list.data}
         isLoading={list.isPending}
         error={list.error}
         columns={columns}
         initialHidden={['updatedByName', 'updatedAt']}
         getRowId={(row) => String(row.id)}
         rowLabel={(row) => row.name}
         form={{
            schema,
            fields,
            emptyValues: {
               name: '',
               email: '',
               description: '',
               sourceEntityId: '',
               notes: '',
               isActive: true,
            },
            toValues: (row) => ({
               name: row.name,
               email: row.email ?? '',
               description: row.description ?? '',
               sourceEntityId: row.sourceEntityId === null ? '' : String(row.sourceEntityId),
               notes: row.notes ?? '',
               isActive: row.isActive,
            }),
         }}
         onCreate={(values) => create.mutateAsync(values)}
         onUpdate={(row, values) => update.mutateAsync({ id: row.id, ...values })}
         onDelete={(row) => remove.mutateAsync({ id: row.id })}
      />
   );
}
