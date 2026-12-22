'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { auditColumns, statusColumn, textColumn } from '@/components/admin/columns';
import { CrudPage } from '@/components/admin/crud-page';
import type { FieldDef } from '@/components/admin/resource-form-sheet';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

type Row = RouterOutputs['teamMember']['list'][number];

const schema = z.object({
   teamId: z.string().min(1, 'Team is required'),
   userId: z.string().min(1, 'User is required'),
   notes: z.string(),
   isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

const columns = [
   textColumn<Row>('id', 'ID'),
   textColumn<Row>('teamName', 'Team', { className: 'font-medium' }),
   textColumn<Row>('userName', 'Member name'),
   textColumn<Row>('username', 'Username'),
   textColumn<Row>('email', 'Email'),
   textColumn<Row>('notes', 'Notes'),
   statusColumn<Row>(),
   ...auditColumns<Row>(),
];

export default function TeamMemberSetupPage() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   const invalidate = () => qc.invalidateQueries({ queryKey: trpc.teamMember.pathKey() });

   const list = useQuery(trpc.teamMember.list.queryOptions());
   const teams = useQuery(trpc.team.options.queryOptions());
   const users = useQuery(trpc.user.options.queryOptions());
   const create = useMutation(trpc.teamMember.create.mutationOptions({ onSuccess: invalidate }));
   const update = useMutation(trpc.teamMember.update.mutationOptions({ onSuccess: invalidate }));
   const remove = useMutation(trpc.teamMember.delete.mutationOptions({ onSuccess: invalidate }));

   const fields: FieldDef<Values>[] = [
      {
         kind: 'select',
         name: 'teamId',
         label: 'Team',
         placeholder: 'Select team',
         options: (teams.data ?? []).map((t) => ({ value: String(t.id), label: t.name })),
         loading: teams.isPending,
      },
      {
         kind: 'combobox',
         name: 'userId',
         label: 'User',
         placeholder: 'Search user by name, username or email',
         options: (users.data ?? []).map((u) => ({
            value: u.id,
            label: u.username ? `${u.name} (${u.username}) · ${u.email}` : `${u.name} · ${u.email}`,
         })),
         loading: users.isPending,
      },
      { kind: 'textarea', name: 'notes', label: 'Notes' },
      {
         kind: 'checkbox',
         name: 'isActive',
         label: 'Active',
         description: 'Inactive members cannot be assigned tasks.',
      },
   ];

   return (
      <CrudPage<Row, Values>
         title='Team Member Setup'
         entityName='Team member'
         rows={list.data}
         isLoading={list.isPending}
         error={list.error}
         columns={columns}
         initialHidden={['updatedByName', 'updatedAt']}
         getRowId={(row) => String(row.id)}
         rowLabel={(row) => `${row.userName} (${row.teamName})`}
         form={{
            schema,
            fields,
            emptyValues: { teamId: '', userId: '', notes: '', isActive: true },
            toValues: (row) => ({
               teamId: String(row.teamId),
               userId: row.userId,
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
