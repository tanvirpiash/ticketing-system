import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import {
   approvalActivity,
   complaintSource,
   customerCategory,
   incidentCategory,
   incidentNature,
   incidentSeverity,
   incidentType,
   manageEntity,
   processEvent,
   processInfo,
   severityLevel,
   sourceEntity,
} from '@/server/db/schema';
import { auditNames, createdByUser, notFound, rethrowDbError, updatedByUser } from '../lib/audit';
import { adminProcedure, createTRPCRouter, idInput, optionalText, protectedProcedure } from '../trpc';

/** All simple lookup tables share the exact same columns (see `lookupTable` in the schema). */
type LookupTable = typeof complaintSource;

const lookupFields = z.object({
   name: z.string().trim().min(1, 'Name is required').max(200),
   description: optionalText,
   notes: optionalText,
   isActive: z.boolean().optional(),
});

export type LookupInput = z.input<typeof lookupFields>;

/** Builds list/options/byId/create/update/delete procedures for a lookup table. */
function lookupRouter(table: LookupTable, label: string) {
   return createTRPCRouter({
      /** Full rows for the admin table (includes audit names). */
      list: protectedProcedure
         .input(z.object({ activeOnly: z.boolean().default(false) }).default({ activeOnly: false }))
         .query(({ ctx, input }) =>
            ctx.db
               .select({
                  id: table.id,
                  name: table.name,
                  description: table.description,
                  notes: table.notes,
                  isActive: table.isActive,
                  createdAt: table.createdAt,
                  updatedAt: table.updatedAt,
                  ...auditNames,
               })
               .from(table)
               .leftJoin(createdByUser, eq(createdByUser.id, table.createdById))
               .leftJoin(updatedByUser, eq(updatedByUser.id, table.updatedById))
               .where(input.activeOnly ? eq(table.isActive, true) : undefined)
               .orderBy(asc(table.id)),
         ),

      /** Active `{ id, name }` pairs for selects. */
      options: protectedProcedure.query(({ ctx }) =>
         ctx.db
            .select({ id: table.id, name: table.name })
            .from(table)
            .where(eq(table.isActive, true))
            .orderBy(asc(table.name)),
      ),

      create: adminProcedure.input(lookupFields).mutation(async ({ ctx, input }) => {
         const [row] = await ctx.db
            .insert(table)
            .values({ ...input, createdById: ctx.user.id, updatedById: ctx.user.id })
            .returning()
            .catch((e: unknown) => rethrowDbError(e, label));
         return row;
      }),

      update: adminProcedure
         .input(idInput.extend(lookupFields.partial().shape))
         .mutation(async ({ ctx, input: { id, ...values } }) => {
            const [row] = await ctx.db
               .update(table)
               .set({ ...values, updatedById: ctx.user.id })
               .where(eq(table.id, id))
               .returning()
               .catch((e: unknown) => rethrowDbError(e, label));
            return row ?? notFound(label);
         }),

      delete: adminProcedure.input(idInput).mutation(async ({ ctx, input }) => {
         const [row] = await ctx.db
            .delete(table)
            .where(eq(table.id, input.id))
            .returning({ id: table.id })
            .catch((e: unknown) => rethrowDbError(e, label));
         return row ?? notFound(label);
      }),
   });
}

const as = (t: unknown) => t as LookupTable;

const severityFields = lookupFields.extend({ level: z.enum(severityLevel.enumValues) });

export const incidentSeverityRouter = createTRPCRouter({
   list: protectedProcedure.query(({ ctx }) =>
      ctx.db
         .select({
            id: incidentSeverity.id,
            name: incidentSeverity.name,
            level: incidentSeverity.level,
            description: incidentSeverity.description,
            notes: incidentSeverity.notes,
            isActive: incidentSeverity.isActive,
            createdAt: incidentSeverity.createdAt,
            updatedAt: incidentSeverity.updatedAt,
            ...auditNames,
         })
         .from(incidentSeverity)
         .leftJoin(createdByUser, eq(createdByUser.id, incidentSeverity.createdById))
         .leftJoin(updatedByUser, eq(updatedByUser.id, incidentSeverity.updatedById))
         .orderBy(asc(incidentSeverity.id)),
   ),
   options: protectedProcedure.query(({ ctx }) =>
      ctx.db
         .select({ id: incidentSeverity.id, name: incidentSeverity.name, level: incidentSeverity.level })
         .from(incidentSeverity)
         .where(eq(incidentSeverity.isActive, true))
         .orderBy(asc(incidentSeverity.id)),
   ),
   create: adminProcedure.input(severityFields).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .insert(incidentSeverity)
         .values({ ...input, createdById: ctx.user.id, updatedById: ctx.user.id })
         .returning()
         .catch((e: unknown) => rethrowDbError(e, 'severity'));
      return row;
   }),
   update: adminProcedure
      .input(idInput.extend(severityFields.partial().shape))
      .mutation(async ({ ctx, input: { id, ...values } }) => {
         const [row] = await ctx.db
            .update(incidentSeverity)
            .set({ ...values, updatedById: ctx.user.id })
            .where(eq(incidentSeverity.id, id))
            .returning();
         return row ?? notFound('Severity');
      }),
   delete: adminProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .delete(incidentSeverity)
         .where(eq(incidentSeverity.id, input.id))
         .returning({ id: incidentSeverity.id })
         .catch((e: unknown) => rethrowDbError(e, 'severity'));
      return row ?? notFound('Severity');
   }),
});

export const complaintSourceRouter = lookupRouter(complaintSource, 'complaint source');
export const sourceEntityRouter = lookupRouter(as(sourceEntity), 'source entity');
export const manageEntityRouter = lookupRouter(as(manageEntity), 'manage entity');
export const incidentCategoryRouter = lookupRouter(as(incidentCategory), 'incident category');
export const incidentNatureRouter = lookupRouter(as(incidentNature), 'incident nature');
export const incidentTypeRouter = lookupRouter(as(incidentType), 'incident type');
export const customerCategoryRouter = lookupRouter(as(customerCategory), 'customer category');
export const approvalActivityRouter = lookupRouter(as(approvalActivity), 'approval activity');
export const processEventRouter = lookupRouter(as(processEvent), 'process event');
export const processInfoRouter = lookupRouter(as(processInfo), 'process');
