'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { BanIcon, CircleCheckIcon } from 'lucide-react';
import * as React from 'react';
import { FaRegEdit } from 'react-icons/fa';
import { IoMdAddCircleOutline } from 'react-icons/io';
import { toast } from 'sonner';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { errorMessage } from '@/components/admin/crud-page';
import { type FieldDef, ResourceFormSheet } from '@/components/admin/resource-form-sheet';
import { ResourceTable } from '@/components/admin/resource-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { formatDateTime } from '@/lib/format';

const USERS_KEY = ['admin', 'users'] as const;

type Role = 'admin' | 'user';

type UserRow = {
   id: string;
   name: string;
   email: string;
   username: string | null;
   role: Role;
   banned: boolean;
   createdAt: Date;
};

/** Better Auth returns `{ data, error }`; turn `error` into a thrown Error for React Query. */
function unwrap<T>(result: {
   data: T | null;
   error: { message?: string | undefined; statusText?: string } | null;
}): T {
   if (result.error) throw new Error(result.error.message || result.error.statusText || 'Request failed');
   if (result.data === null) throw new Error('Empty response');
   return result.data;
}

function readUsername(user: object): string | null {
   return 'username' in user && typeof user.username === 'string' ? user.username : null;
}

async function fetchUsers(): Promise<UserRow[]> {
   const data = unwrap(await authClient.admin.listUsers({ query: { limit: 100, sortBy: 'createdAt' } }));
   return data.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      username: readUsername(u),
      role: u.role === 'admin' ? 'admin' : 'user',
      banned: u.banned === true,
      createdAt: new Date(u.createdAt),
   }));
}

const roleOptions = [
   { value: 'user', label: 'User' },
   { value: 'admin', label: 'Admin' },
];
const roleSchema = z.enum(['admin', 'user'], 'Role is required');

const createSchema = z.object({
   name: z.string().trim().min(1, 'Name is required'),
   username: z
      .string()
      .trim()
      .min(3, 'At least 3 characters')
      .max(30)
      .regex(/^[a-zA-Z0-9_.]+$/, 'Letters, numbers, underscore and dot only'),
   email: z.email('Enter a valid email'),
   password: z.string().min(8, 'At least 8 characters'),
   role: roleSchema,
});
type CreateValues = z.infer<typeof createSchema>;

const createFields: FieldDef<CreateValues>[] = [
   { kind: 'text', name: 'name', label: 'Full name' },
   {
      kind: 'text',
      name: 'username',
      label: 'Username',
      autoComplete: 'off',
      description: 'Used to sign in.',
   },
   { kind: 'text', name: 'email', label: 'Email', type: 'email', autoComplete: 'off' },
   { kind: 'text', name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
   { kind: 'select', name: 'role', label: 'Role', options: roleOptions },
];

const editSchema = z.object({
   role: roleSchema,
   newPassword: z.union([z.string().min(8, 'At least 8 characters'), z.literal('')]),
});
type EditValues = z.infer<typeof editSchema>;

const editFields: FieldDef<EditValues>[] = [
   { kind: 'select', name: 'role', label: 'Role', options: roleOptions },
   {
      kind: 'text',
      name: 'newPassword',
      label: 'New password',
      type: 'password',
      autoComplete: 'new-password',
      description: 'Leave empty to keep the current password.',
   },
];

type UserRowHandlers = { onEdit: (user: UserRow) => void; onToggleBan: (user: UserRow) => void };

function buildColumns({ onEdit, onToggleBan }: UserRowHandlers): ColumnDef<UserRow>[] {
   return [
      {
         id: 'username',
         accessorFn: (u) => u.username ?? '',
         header: () => <span>Username</span>,
         cell: ({ row }) => row.original.username ?? <span className='text-slate-400'>—</span>,
         meta: { label: 'Username', isFilterable: true },
      },
      {
         id: 'name',
         accessorKey: 'name',
         header: () => <span>Name</span>,
         cell: ({ row }) => <span className='font-medium'>{row.original.name}</span>,
         meta: { label: 'Name', isFilterable: true },
      },
      {
         id: 'email',
         accessorKey: 'email',
         header: () => <span>Email</span>,
         meta: { label: 'Email', isFilterable: true },
      },
      {
         id: 'role',
         accessorKey: 'role',
         header: () => <span>Role</span>,
         cell: ({ row }) => (
            <Badge
               variant='outline'
               className={
                  row.original.role === 'admin'
                     ? 'border-transparent bg-blue-100 text-blue-700 capitalize'
                     : 'border-transparent bg-slate-100 text-slate-700 capitalize'
               }
            >
               {row.original.role}
            </Badge>
         ),
         meta: { label: 'Role', isFilterable: true },
      },
      {
         id: 'banned',
         accessorFn: (u) => (u.banned ? 'Banned' : 'Active'),
         header: () => <span>Status</span>,
         cell: ({ row }) =>
            row.original.banned ? (
               <Badge variant='outline' className='border-transparent bg-red-100 text-red-700'>
                  Banned
               </Badge>
            ) : (
               <Badge variant='outline' className='border-transparent bg-emerald-100 text-emerald-700'>
                  Active
               </Badge>
            ),
         meta: { label: 'Status', isFilterable: true },
      },
      {
         id: 'createdAt',
         accessorFn: (u) => u.createdAt.getTime(),
         header: () => <span>Created at</span>,
         cell: ({ row }) => (
            <span className='whitespace-nowrap'>{formatDateTime(row.original.createdAt)}</span>
         ),
         meta: { label: 'Created at', isFilterable: true },
      },
      {
         id: 'action',
         header: () => <span>Action</span>,
         cell: ({ row }) => (
            <span className='flex items-center justify-start gap-2'>
               <button
                  type='button'
                  className='rounded border border-border-color p-1'
                  aria-label='Edit'
                  title='Change role / password'
                  onClick={() => onEdit(row.original)}
               >
                  <FaRegEdit size={18} color='#000AFFD9' />
               </button>
               <button
                  type='button'
                  className='rounded border border-border-color p-1'
                  aria-label={row.original.banned ? 'Unban' : 'Ban'}
                  title={row.original.banned ? 'Unban' : 'Ban'}
                  onClick={() => onToggleBan(row.original)}
               >
                  {row.original.banned ? (
                     <CircleCheckIcon size={18} className='text-emerald-600' />
                  ) : (
                     <BanIcon size={18} className='text-red-600' />
                  )}
               </button>
            </span>
         ),
         enableHiding: false,
         enableSorting: false,
         meta: { label: 'Action', isSticky: true },
      },
   ];
}

export default function UsersPage() {
   const qc = useQueryClient();
   const users = useQuery({ queryKey: USERS_KEY, queryFn: fetchUsers });
   const invalidate = () => qc.invalidateQueries({ queryKey: USERS_KEY });

   const [createOpen, setCreateOpen] = React.useState(false);
   const [editing, setEditing] = React.useState<UserRow | null>(null);
   const [lastEditing, setLastEditing] = React.useState<UserRow | null>(null);
   const [banTarget, setBanTarget] = React.useState<UserRow | null>(null);

   const createUser = useMutation({
      mutationFn: async (v: CreateValues) =>
         unwrap(
            await authClient.admin.createUser({
               name: v.name,
               email: v.email,
               password: v.password,
               role: v.role,
               data: { username: v.username },
            }),
         ),
      onSuccess: invalidate,
   });

   const editUser = useMutation({
      mutationFn: async ({ user, values }: { user: UserRow; values: EditValues }) => {
         if (values.role !== user.role) {
            unwrap(await authClient.admin.setRole({ userId: user.id, role: values.role }));
         }
         if (values.newPassword) {
            unwrap(
               await authClient.admin.setUserPassword({ userId: user.id, newPassword: values.newPassword }),
            );
         }
      },
      onSuccess: invalidate,
   });

   const toggleBan = useMutation({
      mutationFn: async (user: UserRow) =>
         user.banned
            ? unwrap(await authClient.admin.unbanUser({ userId: user.id }))
            : unwrap(await authClient.admin.banUser({ userId: user.id })),
      onSuccess: async (_data, user) => {
         await invalidate();
         toast.success(user.banned ? `${user.name} unbanned` : `${user.name} banned`);
         setBanTarget(null);
      },
      onError: (err) => toast.error(errorMessage(err)),
   });

   const columns = React.useMemo(
      () =>
         buildColumns({
            onEdit: (user) => {
               setEditing(user);
               setLastEditing(user);
            },
            onToggleBan: setBanTarget,
         }),
      [],
   );

   const editTarget = editing ?? lastEditing;

   return (
      <>
         <div className='flex items-center justify-between border-b border-border-color p-4'>
            <div>
               <h2 className='font-semibold'>Users</h2>
               <p className='text-sm text-slate-500'>Accounts are created here; self sign-up is disabled.</p>
            </div>
            <Button className='bg-primary' onClick={() => setCreateOpen(true)}>
               <IoMdAddCircleOutline size={18} />
               Add
            </Button>
         </div>
         <ResourceTable
            data={users.data}
            columns={columns}
            getRowId={(u) => u.id}
            isLoading={users.isPending}
            error={users.error}
         />

         <ResourceFormSheet<CreateValues>
            open={createOpen}
            onOpenChange={setCreateOpen}
            mode='create'
            title='Add user'
            schema={createSchema}
            fields={createFields}
            values={{ name: '', username: '', email: '', password: '', role: 'user' }}
            onSubmit={async (values) => {
               try {
                  await createUser.mutateAsync(values);
                  toast.success('User created');
               } catch (err) {
                  toast.error(errorMessage(err));
                  throw err;
               }
            }}
         />

         <ResourceFormSheet<EditValues>
            open={editing !== null}
            onOpenChange={(open) => {
               if (!open) setEditing(null);
            }}
            mode='edit'
            title={editTarget ? `Update ${editTarget.name}` : 'Update user'}
            schema={editSchema}
            fields={editFields}
            values={{ role: editTarget?.role ?? 'user', newPassword: '' }}
            onSubmit={async (values) => {
               if (!editTarget) return;
               try {
                  await editUser.mutateAsync({ user: editTarget, values });
                  toast.success('User updated');
               } catch (err) {
                  toast.error(errorMessage(err));
                  throw err;
               }
            }}
         />

         <ConfirmDialog
            open={banTarget !== null}
            onOpenChange={(open) => {
               if (!open) setBanTarget(null);
            }}
            title={banTarget?.banned ? 'Unban user?' : 'Ban user?'}
            description={
               banTarget?.banned
                  ? `${banTarget.name} will be able to sign in again.`
                  : `${banTarget?.name ?? 'This user'} will be signed out and blocked from signing in.`
            }
            confirmLabel={banTarget?.banned ? 'Unban' : 'Ban'}
            destructive={!banTarget?.banned}
            pending={toggleBan.isPending}
            onConfirm={() => {
               if (banTarget) toggleBan.mutate(banTarget);
            }}
         />
      </>
   );
}
