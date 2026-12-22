'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { auditColumns, statusColumn, textColumn } from '@/components/admin/columns';
import { CrudPage } from '@/components/admin/crud-page';
import { lookupSchema, lookupToValues } from '@/components/admin/lookup-page';
import type { FieldDef } from '@/components/admin/resource-form-sheet';
import { SeverityBadge } from '@/components/tickets/badges';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

type Row = RouterOutputs['incidentSeverity']['list'][number];

const LEVELS = ['critical', 'moderate', 'mild'] as const;

const schema = lookupSchema.extend({
   // '' while nothing is picked; the refine below turns that into a field error.
   level: z.union([z.enum(LEVELS), z.literal('')]).refine((v): boolean => v !== '', 'Level is required'),
});
type Values = z.infer<typeof schema>;

const fields: FieldDef<Values>[] = [
   { kind: 'text', name: 'name', label: 'Severity name', placeholder: 'Type severity name here' },
   {
      kind: 'select',
      name: 'level',
      label: 'Level',
      placeholder: 'Select level',
      options: [
         { value: 'critical', label: 'Critical' },
         { value: 'moderate', label: 'Moderate' },
         { value: 'mild', label: 'Mild' },
      ],
   },
   { kind: 'textarea', name: 'description', label: 'Description' },
   { kind: 'textarea', name: 'notes', label: 'Notes' },
   {
      kind: 'checkbox',
      name: 'isActive',
      label: 'Active',
      description: 'Inactive entries are hidden from pickers.',
   },
];

const columns = [
   textColumn<Row>('id', 'ID'),
   textColumn<Row>('name', 'Severity name', { className: 'font-medium' }),
   textColumn<Row>('level', 'Level', { cell: (row) => <SeverityBadge level={row.level} /> }),
   textColumn<Row>('description', 'Description'),
   textColumn<Row>('notes', 'Notes'),
   statusColumn<Row>(),
   ...auditColumns<Row>(),
];

export default function ComplaintIncidentSeverityPage() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const invalidate = () => qc.invalidateQueries({ queryKey: trpc.incidentSeverity.pathKey() });

   const list = useQuery(trpc.incidentSeverity.list.queryOptions());
   const create = useMutation(trpc.incidentSeverity.create.mutationOptions({ onSuccess: invalidate }));
   const update = useMutation(trpc.incidentSeverity.update.mutationOptions({ onSuccess: invalidate }));
   const remove = useMutation(trpc.incidentSeverity.delete.mutationOptions({ onSuccess: invalidate }));

   function toInput({ level, ...rest }: Values) {
      if (level === '') throw new Error('Level is required');
      return { ...rest, level };
   }

   return (
      <CrudPage<Row, Values>
         title='Complaint Incident Severity'
         entityName='Incident severity'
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
            emptyValues: { name: '', level: '', description: '', notes: '', isActive: true },
            toValues: (row) => ({ ...lookupToValues(row), level: row.level }),
         }}
         onCreate={(values) => create.mutateAsync(toInput(values))}
         onUpdate={(row, values) => update.mutateAsync({ id: row.id, ...toInput(values) })}
         onDelete={(row) => remove.mutateAsync({ id: row.id })}
      />
   );
}
