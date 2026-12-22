'use client';

import type { ColumnDef } from '@tanstack/react-table';
import * as React from 'react';
import type { FieldValues } from 'react-hook-form';
import { FaRegEdit } from 'react-icons/fa';
import { IoMdAddCircleOutline } from 'react-icons/io';
import { RiDeleteBinLine } from 'react-icons/ri';
import { toast } from 'sonner';
import type { z } from 'zod';

import { Button } from '@/components/ui/button';

import { ConfirmDialog } from './confirm-dialog';
import { type FieldDef, ResourceFormSheet } from './resource-form-sheet';
import { ResourceTable } from './resource-table';

/** Human-readable message from a thrown tRPC / Better Auth / unknown error. */
export function errorMessage(error: unknown): string {
   if (error instanceof Error && error.message) return error.message;
   if (
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof error.message === 'string'
   ) {
      return error.message;
   }
   return 'Something went wrong';
}

export type CrudFormConfig<TRow, TValues extends FieldValues> = {
   /** Input type == output type (no transforms / defaults) so the form values are exactly `TValues`. */
   schema: z.ZodType<TValues, TValues>;
   fields: readonly FieldDef<TValues>[];
   /** Initial values for "Add". */
   emptyValues: TValues;
   /** Initial values when editing `row`. */
   toValues: (row: TRow) => TValues;
};

export type CrudPageProps<TRow, TValues extends FieldValues> = {
   /** Page heading, e.g. "Complaint Source Info". */
   title: string;
   description?: string;
   /** Singular noun used in sheet titles, toasts and dialogs, e.g. "Complaint source". */
   entityName: string;
   rows: readonly TRow[] | undefined;
   isLoading?: boolean;
   error?: { message: string } | null;
   /** Data columns (the select and action columns are added automatically). */
   columns: ColumnDef<TRow>[];
   initialHidden?: readonly string[];
   getRowId: (row: TRow) => string;
   /** Shown in the delete confirmation, e.g. the row's name. */
   rowLabel: (row: TRow) => string;
   form: CrudFormConfig<TRow, TValues>;
   /** Each callback should reject on failure (e.g. `mutation.mutateAsync`); errors are toasted. */
   onCreate: (values: TValues) => Promise<unknown>;
   onUpdate: (row: TRow, values: TValues) => Promise<unknown>;
   onDelete?: (row: TRow) => Promise<unknown>;
   /** Extra per-row buttons rendered before edit/delete. */
   rowActions?: (row: TRow) => React.ReactNode;
   /** Extra controls next to the search box. */
   toolbar?: React.ReactNode;
};

export type RowActionHandlers<TRow> = {
   onEdit: (row: TRow) => void;
   onDelete?: ((row: TRow) => void) | undefined;
   /** Extra buttons rendered before edit/delete. */
   rowActions?: ((row: TRow) => React.ReactNode) | undefined;
};

/** Sticky "Action" column with edit / delete icon buttons (plus optional extra actions). */
export function actionColumn<TRow>({
   onEdit,
   onDelete,
   rowActions,
}: RowActionHandlers<TRow>): ColumnDef<TRow> {
   return {
      id: 'action',
      header: ActionHeader,
      cell: ({ row }) => (
         <span className='flex items-center justify-start gap-2'>
            {rowActions?.(row.original)}
            <button
               type='button'
               className='rounded border border-border-color p-1'
               aria-label='Edit'
               onClick={() => onEdit(row.original)}
            >
               <FaRegEdit size={18} color='#000AFFD9' />
            </button>
            {onDelete ? (
               <button
                  type='button'
                  className='rounded border border-border-color p-1'
                  aria-label='Delete'
                  onClick={() => onDelete(row.original)}
               >
                  <RiDeleteBinLine size={18} color='red' />
               </button>
            ) : null}
         </span>
      ),
      enableHiding: false,
      enableSorting: false,
      meta: { label: 'Action', isSticky: true },
   };
}

function ActionHeader() {
   return <span>Action</span>;
}

type SheetState<TRow> = { mode: 'create' } | { mode: 'edit'; row: TRow } | null;

/** Header + table + add/edit sheet + delete confirmation for one admin resource. */
export function CrudPage<TRow, TValues extends FieldValues>({
   title,
   description,
   entityName,
   rows,
   isLoading,
   error,
   columns,
   initialHidden,
   getRowId,
   rowLabel,
   form,
   onCreate,
   onUpdate,
   onDelete,
   rowActions,
   toolbar,
}: CrudPageProps<TRow, TValues>) {
   const [sheet, setSheet] = React.useState<SheetState<TRow>>(null);
   // Keep the last row around while the sheet animates closed.
   const [lastSheet, setLastSheet] = React.useState<Exclude<SheetState<TRow>, null>>({ mode: 'create' });
   const [deleting, setDeleting] = React.useState<TRow | null>(null);
   const [deletePending, setDeletePending] = React.useState(false);

   const openSheet = React.useCallback((next: Exclude<SheetState<TRow>, null>) => {
      setSheet(next);
      setLastSheet(next);
   }, []);

   const allColumns = React.useMemo<ColumnDef<TRow>[]>(
      () => [
         ...columns,
         actionColumn<TRow>({
            onEdit: (row) => openSheet({ mode: 'edit', row }),
            onDelete: onDelete ? setDeleting : undefined,
            rowActions,
         }),
      ],
      [columns, rowActions, onDelete, openSheet],
   );

   const current = sheet ?? lastSheet;

   async function handleSubmit(values: TValues) {
      try {
         if (current.mode === 'create') {
            await onCreate(values);
            toast.success(`${entityName} added`);
         } else {
            await onUpdate(current.row, values);
            toast.success(`${entityName} updated`);
         }
      } catch (err) {
         toast.error(errorMessage(err));
         throw err;
      }
   }

   async function handleDelete() {
      if (!deleting || !onDelete) return;
      setDeletePending(true);
      try {
         await onDelete(deleting);
         toast.success(`${entityName} deleted`);
         setDeleting(null);
      } catch (err) {
         toast.error(errorMessage(err));
      } finally {
         setDeletePending(false);
      }
   }

   return (
      <>
         <div className='flex items-center justify-between border-b border-border-color p-4'>
            <div>
               <h2 className='font-semibold'>{title}</h2>
               {description ? <p className='text-sm text-slate-500'>{description}</p> : null}
            </div>
            <Button className='bg-primary' onClick={() => openSheet({ mode: 'create' })}>
               <IoMdAddCircleOutline size={18} />
               Add
            </Button>
         </div>
         <ResourceTable
            data={rows}
            columns={allColumns}
            getRowId={getRowId}
            isLoading={isLoading ?? false}
            error={error ?? null}
            {...(initialHidden ? { initialHidden } : {})}
            toolbar={toolbar}
         />
         <ResourceFormSheet<TValues>
            open={sheet !== null}
            onOpenChange={(open) => {
               if (!open) setSheet(null);
            }}
            mode={current.mode}
            title={current.mode === 'create' ? `Add ${entityName}` : `Update ${entityName}`}
            schema={form.schema}
            fields={form.fields}
            values={current.mode === 'create' ? form.emptyValues : form.toValues(current.row)}
            onSubmit={handleSubmit}
         />
         <ConfirmDialog
            open={deleting !== null}
            onOpenChange={(open) => {
               if (!open) setDeleting(null);
            }}
            title={`Delete ${entityName.toLowerCase()}?`}
            description={
               deleting ? (
                  <>
                     <strong>{rowLabel(deleting)}</strong> will be permanently deleted. This cannot be undone.
                  </>
               ) : null
            }
            confirmLabel='Delete'
            destructive
            pending={deletePending}
            onConfirm={() => void handleDelete()}
         />
      </>
   );
}
