'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as React from 'react';
import { z } from 'zod';

import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

import { auditColumns, statusColumn, textColumn } from './columns';
import { CrudPage } from './crud-page';
import type { FieldDef } from './resource-form-sheet';

/** Routers built by `lookupRouter` on the server: identical procedures and row shape. */
export type SimpleLookup =
   | 'complaintSource'
   | 'sourceEntity'
   | 'manageEntity'
   | 'incidentCategory'
   | 'incidentNature'
   | 'incidentType'
   | 'customerCategory'
   | 'approvalActivity'
   | 'processEvent'
   | 'processInfo';

export type LookupRow = RouterOutputs['complaintSource']['list'][number];

export const lookupSchema = z.object({
   name: z.string().trim().min(1, 'Name is required').max(200),
   description: z.string(),
   notes: z.string(),
   isActive: z.boolean(),
});
export type LookupValues = z.infer<typeof lookupSchema>;

export const emptyLookupValues: LookupValues = { name: '', description: '', notes: '', isActive: true };

export function lookupToValues(row: LookupRow): LookupValues {
   return {
      name: row.name,
      description: row.description ?? '',
      notes: row.notes ?? '',
      isActive: row.isActive,
   };
}

export type LookupLabels = {
   /** Label of the `name` field/column, e.g. "Source name". */
   name: string;
   /** @default 'Description' */
   description?: string;
   /** @default 'Notes' */
   notes?: string;
};

export function lookupFields(labels: LookupLabels): FieldDef<LookupValues>[] {
   return [
      {
         kind: 'text',
         name: 'name',
         label: labels.name,
         placeholder: `Type ${labels.name.toLowerCase()} here`,
      },
      { kind: 'textarea', name: 'description', label: labels.description ?? 'Description' },
      { kind: 'textarea', name: 'notes', label: labels.notes ?? 'Notes' },
      {
         kind: 'checkbox',
         name: 'isActive',
         label: 'Active',
         description: 'Inactive entries are hidden from pickers.',
      },
   ];
}

type LookupCrudPageProps = {
   resource: SimpleLookup;
   title: string;
   entityName: string;
   labels: LookupLabels;
   description?: string;
};

/** Complete CRUD page for one of the simple lookup routers. */
export function LookupCrudPage({ resource, title, entityName, labels, description }: LookupCrudPageProps) {
   const trpc = useTRPC();
   const router = trpc[resource];
   const qc = useQueryClient();
   const invalidate = () => qc.invalidateQueries({ queryKey: router.pathKey() });

   const list = useQuery(router.list.queryOptions());
   const create = useMutation(router.create.mutationOptions({ onSuccess: invalidate }));
   const update = useMutation(router.update.mutationOptions({ onSuccess: invalidate }));
   const remove = useMutation(router.delete.mutationOptions({ onSuccess: invalidate }));

   const columns = React.useMemo(
      () => [
         textColumn<LookupRow>('id', 'ID'),
         textColumn<LookupRow>('name', labels.name, { className: 'font-medium' }),
         textColumn<LookupRow>('description', labels.description ?? 'Description'),
         textColumn<LookupRow>('notes', labels.notes ?? 'Notes'),
         statusColumn<LookupRow>(),
         ...auditColumns<LookupRow>(),
      ],
      [labels.name, labels.description, labels.notes],
   );
   const fields = lookupFields(labels);

   return (
      <CrudPage<LookupRow, LookupValues>
         title={title}
         {...(description ? { description } : {})}
         entityName={entityName}
         rows={list.data}
         isLoading={list.isPending}
         error={list.error}
         columns={columns}
         initialHidden={['updatedByName', 'updatedAt']}
         getRowId={(row) => String(row.id)}
         rowLabel={(row) => row.name}
         form={{ schema: lookupSchema, fields, emptyValues: emptyLookupValues, toValues: lookupToValues }}
         onCreate={(values) => create.mutateAsync(values)}
         onUpdate={(row, values) => update.mutateAsync({ id: row.id, ...values })}
         onDelete={(row) => remove.mutateAsync({ id: row.id })}
      />
   );
}
