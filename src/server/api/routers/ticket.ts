import { TRPCError } from '@trpc/server';
import { and, asc, desc, eq, exists, gte, inArray, notExists, type SQL, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { z } from 'zod';
import type { Db } from '@/server/db';
import {
   complaintSource,
   customer,
   customerCategory,
   incidentCategory,
   incidentNature,
   incidentSeverity,
   incidentType,
   manageEntity,
   severityLevel,
   sourceEntity,
   team,
   ticket,
   ticketActivity,
   ticketTask,
   user,
} from '@/server/db/schema';
import { notFound } from '../lib/audit';
import { startOfToday } from '../lib/time';
import {
   createTRPCRouter,
   getUserTeam,
   idInput,
   optionalId,
   optionalText,
   protectedProcedure,
} from '../trpc';

const receivedBy = alias(user, 'received_by');
const closedBy = alias(user, 'closed_by');

/** Comma-separated names of users with OPEN tasks on the ticket. */
const openAssignees = sql<string | null>`(
   select string_agg(distinct u.name, ', ')
   from ${ticketTask} tt join ${user} u on u.id = tt.assignee_id
   where tt.ticket_id = ${ticket.id} and tt.status = 'open'
)`;

const openTaskCount = sql<number>`(
   select count(*)::int from ${ticketTask} tt
   where tt.ticket_id = ${ticket.id} and tt.status = 'open'
)`;

/** Columns returned for every ticket list row. */
const listColumns = {
   id: ticket.id,
   refNo: ticket.refNo,
   status: ticket.status,
   description: ticket.description,
   preliminaryFindings: ticket.preliminaryFindings,
   createdAt: ticket.createdAt,
   incidentAt: ticket.incidentAt,
   closedAt: ticket.closedAt,
   customerId: customer.id,
   clientCode: customer.clientCode,
   branchCode: customer.branchCode,
   customerName: customer.name,
   customerCategory: customerCategory.name,
   sourceName: complaintSource.name,
   categoryName: incidentCategory.name,
   natureName: incidentNature.name,
   typeName: incidentType.name,
   severityName: incidentSeverity.name,
   severityLevel: incidentSeverity.level,
   teamId: ticket.teamId,
   teamName: team.name,
   createdByName: receivedBy.name,
   closedByName: closedBy.name,
   assignees: openAssignees,
   openTaskCount,
};

function listQuery(db: Db) {
   return db
      .select(listColumns)
      .from(ticket)
      .innerJoin(customer, eq(customer.id, ticket.customerId))
      .leftJoin(customerCategory, eq(customerCategory.id, customer.categoryId))
      .leftJoin(complaintSource, eq(complaintSource.id, ticket.receiveSourceId))
      .leftJoin(incidentCategory, eq(incidentCategory.id, ticket.categoryId))
      .leftJoin(incidentNature, eq(incidentNature.id, ticket.natureId))
      .leftJoin(incidentType, eq(incidentType.id, ticket.typeId))
      .leftJoin(incidentSeverity, eq(incidentSeverity.id, ticket.severityId))
      .leftJoin(team, eq(team.id, ticket.teamId))
      .leftJoin(receivedBy, eq(receivedBy.id, ticket.receivedById))
      .leftJoin(closedBy, eq(closedBy.id, ticket.closedById));
}

export type TicketListRow = Awaited<ReturnType<ReturnType<typeof listQuery>['execute']>>[number];

export const ticketScope = z.enum([
   /** tickets currently assigned to my team */
   'team',
   /** tickets where I have (had) a task */
   'assignedToMe',
   /** tickets I closed */
   'resolvedByMe',
   /** tickets I created */
   'createdByMe',
   /** open tickets with no open task */
   'unassigned',
   /** everything */
   'all',
]);

const listInput = z.object({
   scope: ticketScope.default('team'),
   status: z.enum(['open', 'closed']).optional(),
   range: z.enum(['today', 'all']).default('all'),
   severityLevel: z.enum(severityLevel.enumValues).optional(),
});

/** Fetches a ticket by id and asserts it exists (optionally that it's open). */
async function loadTicket(db: Db, id: number, opts: { mustBeOpen?: boolean } = {}) {
   const [row] = await db.select().from(ticket).where(eq(ticket.id, id)).limit(1);
   if (!row) notFound('Ticket');
   if (opts.mustBeOpen && row.status !== 'open') {
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'This ticket is closed.' });
   }
   return row;
}

async function assertNoOpenTasks(db: Db, ticketId: number, action: string) {
   const [{ count } = { count: 0 }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(ticketTask)
      .where(and(eq(ticketTask.ticketId, ticketId), eq(ticketTask.status, 'open')));
   if (count > 0) {
      throw new TRPCError({
         code: 'PRECONDITION_FAILED',
         message: `Complete all ${count} open task(s) of this ticket before ${action}.`,
      });
   }
}

const createInput = z
   .object({
      customerId: z.coerce.number().int().positive().optional(),
      clientCode: z.string().trim().optional(),
      branchCode: z.string().trim().optional(),
      receiveSourceId: optionalId,
      receiveSourceInfo: optionalText,
      receivedAt: z.coerce.date().optional(),
      incidentAt: z.coerce.date().nullish(),
      sourceEntityId: optionalId,
      manageEntityId: optionalId,
      categoryId: optionalId,
      natureId: optionalId,
      typeId: optionalId,
      severityId: optionalId,
      teamId: z.coerce.number().int().positive({ message: 'Assign a team' }),
      description: z.string().trim().min(1, 'Description is required').max(2000),
      preliminaryFindings: optionalText,
      publicNote: optionalText,
      privateNote: optionalText,
      sendNotification: z.boolean().default(false),
      sendEmail: z.boolean().default(false),
   })
   .refine((v) => v.customerId || (v.clientCode && v.branchCode), {
      message: 'Select a customer',
      path: ['customerId'],
   });

/** Editable ticket classification fields (sidebar quick-edit + details form). */
const updateInput = idInput
   .extend({
      receiveSourceId: optionalId,
      receiveSourceInfo: optionalText,
      incidentAt: z.coerce.date().nullish(),
      sourceEntityId: optionalId,
      manageEntityId: optionalId,
      categoryId: optionalId,
      natureId: optionalId,
      typeId: optionalId,
      severityId: optionalId,
      description: z.string().trim().min(1).max(2000),
      preliminaryFindings: optionalText,
      sendNotification: z.boolean(),
      sendEmail: z.boolean(),
   })
   .partial({
      receiveSourceId: true,
      receiveSourceInfo: true,
      incidentAt: true,
      sourceEntityId: true,
      manageEntityId: true,
      categoryId: true,
      natureId: true,
      typeId: true,
      severityId: true,
      description: true,
      preliminaryFindings: true,
      sendNotification: true,
      sendEmail: true,
   });

const fieldLabels: Record<string, string> = {
   receiveSourceId: 'Receive source',
   receiveSourceInfo: 'Source info',
   incidentAt: 'Incident time',
   sourceEntityId: 'Source entity',
   manageEntityId: 'Manage entity',
   categoryId: 'Category',
   natureId: 'Incident nature',
   typeId: 'Incident type',
   severityId: 'Severity',
   description: 'Description',
   preliminaryFindings: 'Preliminary findings',
   sendNotification: 'Send notification',
   sendEmail: 'Send email',
};

export const ticketRouter = createTRPCRouter({
   list: protectedProcedure.input(listInput).query(async ({ ctx, input }) => {
      const me = ctx.user.id;
      const where: (SQL | undefined)[] = [];
      const today = startOfToday();

      if (input.status) where.push(eq(ticket.status, input.status));
      if (input.severityLevel) where.push(eq(incidentSeverity.level, input.severityLevel));

      switch (input.scope) {
         case 'team': {
            const myTeam = await getUserTeam(me);
            if (!myTeam) return [];
            where.push(eq(ticket.teamId, myTeam.id));
            if (input.range === 'today') where.push(gte(ticket.createdAt, today));
            break;
         }
         case 'assignedToMe':
            where.push(
               exists(
                  ctx.db
                     .select({ one: sql`1` })
                     .from(ticketTask)
                     .where(
                        and(
                           eq(ticketTask.ticketId, ticket.id),
                           eq(ticketTask.assigneeId, me),
                           input.range === 'today' ? gte(ticketTask.createdAt, today) : undefined,
                        ),
                     ),
               ),
            );
            break;
         case 'resolvedByMe':
            where.push(eq(ticket.closedById, me));
            if (input.range === 'today') where.push(gte(ticket.closedAt, today));
            break;
         case 'createdByMe':
            where.push(eq(ticket.receivedById, me));
            if (input.range === 'today') where.push(gte(ticket.createdAt, today));
            break;
         case 'unassigned':
            where.push(
               eq(ticket.status, 'open'),
               notExists(
                  ctx.db
                     .select({ one: sql`1` })
                     .from(ticketTask)
                     .where(and(eq(ticketTask.ticketId, ticket.id), eq(ticketTask.status, 'open'))),
               ),
            );
            if (input.range === 'today') where.push(gte(ticket.createdAt, today));
            break;
         case 'all':
            if (input.range === 'today') where.push(gte(ticket.createdAt, today));
            break;
      }

      return listQuery(ctx.db)
         .where(and(...where))
         .orderBy(desc(ticket.createdAt));
   }),

   /** Recent tickets of one customer (customer page + sidebar). */
   byCustomer: protectedProcedure
      .input(
         z.object({ customerId: z.number().int().positive(), limit: z.number().int().max(100).default(20) }),
      )
      .query(({ ctx, input }) =>
         listQuery(ctx.db)
            .where(eq(ticket.customerId, input.customerId))
            .orderBy(desc(ticket.createdAt))
            .limit(input.limit),
      ),

   /** Full ticket for the details page. */
   byRef: protectedProcedure.input(z.object({ refNo: z.string().min(1) })).query(async ({ ctx, input }) => {
      const [row] = await listQuery(ctx.db).where(eq(ticket.refNo, input.refNo)).limit(1);
      if (!row) return notFound('Ticket');
      const [extra] = await ctx.db
         .select({
            receiveSourceId: ticket.receiveSourceId,
            receiveSourceInfo: ticket.receiveSourceInfo,
            receivedAt: ticket.receivedAt,
            sourceEntityId: ticket.sourceEntityId,
            sourceEntityName: sourceEntity.name,
            manageEntityId: ticket.manageEntityId,
            manageEntityName: manageEntity.name,
            categoryId: ticket.categoryId,
            natureId: ticket.natureId,
            typeId: ticket.typeId,
            severityId: ticket.severityId,
            sendNotification: ticket.sendNotification,
            sendEmail: ticket.sendEmail,
            closeReason: ticket.closeReason,
            updatedAt: ticket.updatedAt,
         })
         .from(ticket)
         .leftJoin(sourceEntity, eq(sourceEntity.id, ticket.sourceEntityId))
         .leftJoin(manageEntity, eq(manageEntity.id, ticket.manageEntityId))
         .where(eq(ticket.id, row.id));
      return { ...row, ...extra! };
   }),

   /**
    * Ordered open tickets of the user's team, for "Ticket X of N" + prev/next
    * navigation on the details page.
    */
   teamQueue: protectedProcedure.query(async ({ ctx }) => {
      const myTeam = await getUserTeam(ctx.user.id);
      if (!myTeam) return [];
      return ctx.db
         .select({ refNo: ticket.refNo, clientCode: customer.clientCode, branchCode: customer.branchCode })
         .from(ticket)
         .innerJoin(customer, eq(customer.id, ticket.customerId))
         .where(and(eq(ticket.teamId, myTeam.id), eq(ticket.status, 'open')))
         .orderBy(asc(ticket.createdAt));
   }),

   create: protectedProcedure.input(createInput).mutation(async ({ ctx, input }) => {
      const {
         publicNote,
         privateNote,
         clientCode,
         branchCode,
         customerId: inputCustomerId,
         ...fields
      } = input;

      let customerId = inputCustomerId;
      if (!customerId) {
         const [c] = await ctx.db
            .select({ id: customer.id })
            .from(customer)
            .where(and(eq(customer.clientCode, clientCode!), eq(customer.branchCode, branchCode!)))
            .limit(1);
         if (!c) notFound('Customer');
         customerId = c.id;
      }

      return ctx.db.transaction(async (tx) => {
         const [created] = await tx
            .insert(ticket)
            .values({ ...fields, customerId, receivedById: ctx.user.id, updatedById: ctx.user.id })
            .returning({ id: ticket.id, refNo: ticket.refNo });
         const t = created!;
         const [teamRow] = await tx.select({ name: team.name }).from(team).where(eq(team.id, fields.teamId));
         const activities: (typeof ticketActivity.$inferInsert)[] = [
            {
               ticketId: t.id,
               actorId: ctx.user.id,
               type: 'created',
               title: `Ticket created and assigned to ${teamRow?.name ?? 'team'}`,
               body: fields.description,
            },
         ];
         if (publicNote) {
            activities.push({
               ticketId: t.id,
               actorId: ctx.user.id,
               type: 'note',
               title: 'Public note',
               body: publicNote,
            });
         }
         if (privateNote) {
            activities.push({
               ticketId: t.id,
               actorId: ctx.user.id,
               type: 'note',
               title: 'Private note',
               body: privateNote,
               isPrivate: true,
            });
         }
         await tx.insert(ticketActivity).values(activities);

         const [c] = await tx
            .select({ clientCode: customer.clientCode, branchCode: customer.branchCode })
            .from(customer)
            .where(eq(customer.id, customerId));
         return { id: t.id, refNo: t.refNo, clientCode: c!.clientCode, branchCode: c!.branchCode };
      });
   }),

   update: protectedProcedure.input(updateInput).mutation(async ({ ctx, input: { id, ...values } }) => {
      const current = await loadTicket(ctx.db, id, { mustBeOpen: true });
      const changed = Object.entries(values).filter(([k, v]) => {
         if (v === undefined) return false;
         const prev = current[k as keyof typeof current];
         if (v instanceof Date || prev instanceof Date) {
            return (v as Date | null)?.getTime?.() !== (prev as Date | null)?.getTime?.();
         }
         return v !== prev;
      });
      if (changed.length === 0) return { id, changed: [] as string[] };

      const labels = changed.map(([k]) => fieldLabels[k] ?? k);
      await ctx.db.transaction(async (tx) => {
         await tx
            .update(ticket)
            .set({ ...Object.fromEntries(changed), updatedById: ctx.user.id })
            .where(eq(ticket.id, id));
         await tx.insert(ticketActivity).values({
            ticketId: id,
            actorId: ctx.user.id,
            type: 'updated',
            title: `Updated ${labels.join(', ')}`,
         });
      });
      return { id, changed: labels };
   }),

   addNote: protectedProcedure
      .input(
         z.object({
            ticketId: z.number().int().positive(),
            body: z.string().trim().min(1, 'Note cannot be empty').max(5000),
            isPrivate: z.boolean().default(false),
         }),
      )
      .mutation(async ({ ctx, input }) => {
         await loadTicket(ctx.db, input.ticketId);
         const [row] = await ctx.db
            .insert(ticketActivity)
            .values({
               ticketId: input.ticketId,
               actorId: ctx.user.id,
               type: 'note',
               title: input.isPrivate ? 'Private note' : 'Public note',
               body: input.body,
               isPrivate: input.isPrivate,
            })
            .returning();
         return row;
      }),

   forward: protectedProcedure
      .input(
         z.object({
            ticketId: z.number().int().positive(),
            teamId: z.coerce.number().int().positive(),
            note: z.string().trim().min(1, 'Add a note for the receiving team').max(5000),
         }),
      )
      .mutation(async ({ ctx, input }) => {
         const current = await loadTicket(ctx.db, input.ticketId, { mustBeOpen: true });
         if (current.teamId === input.teamId) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'The ticket is already with this team.' });
         }
         await assertNoOpenTasks(ctx.db, input.ticketId, 'forwarding');
         const teams = await ctx.db
            .select({ id: team.id, name: team.name })
            .from(team)
            .where(inArray(team.id, [input.teamId, ...(current.teamId ? [current.teamId] : [])]));
         const to = teams.find((t) => t.id === input.teamId);
         if (!to) notFound('Team');
         const from = teams.find((t) => t.id === current.teamId);

         await ctx.db.transaction(async (tx) => {
            await tx
               .update(ticket)
               .set({ teamId: input.teamId, updatedById: ctx.user.id })
               .where(eq(ticket.id, input.ticketId));
            await tx.insert(ticketActivity).values({
               ticketId: input.ticketId,
               actorId: ctx.user.id,
               type: 'forwarded',
               title: `Forwarded from ${from?.name ?? 'unassigned'} to ${to.name}`,
               body: input.note,
            });
         });
         return { ok: true as const };
      }),

   close: protectedProcedure
      .input(
         z.object({
            ticketId: z.number().int().positive(),
            reason: z.string().trim().min(1, 'A closing reason is required').max(5000),
         }),
      )
      .mutation(async ({ ctx, input }) => {
         await loadTicket(ctx.db, input.ticketId, { mustBeOpen: true });
         await assertNoOpenTasks(ctx.db, input.ticketId, 'closing');
         await ctx.db.transaction(async (tx) => {
            await tx
               .update(ticket)
               .set({
                  status: 'closed',
                  closedAt: new Date(),
                  closedById: ctx.user.id,
                  closeReason: input.reason,
                  updatedById: ctx.user.id,
               })
               .where(eq(ticket.id, input.ticketId));
            await tx.insert(ticketActivity).values({
               ticketId: input.ticketId,
               actorId: ctx.user.id,
               type: 'closed',
               title: 'Ticket closed',
               body: input.reason,
            });
         });
         return { ok: true as const };
      }),

   reopen: protectedProcedure
      .input(z.object({ ticketId: z.number().int().positive(), reason: z.string().trim().min(1).max(5000) }))
      .mutation(async ({ ctx, input }) => {
         const current = await loadTicket(ctx.db, input.ticketId);
         if (current.status === 'open') {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'The ticket is already open.' });
         }
         await ctx.db.transaction(async (tx) => {
            await tx
               .update(ticket)
               .set({
                  status: 'open',
                  closedAt: null,
                  closedById: null,
                  closeReason: null,
                  updatedById: ctx.user.id,
               })
               .where(eq(ticket.id, input.ticketId));
            await tx.insert(ticketActivity).values({
               ticketId: input.ticketId,
               actorId: ctx.user.id,
               type: 'reopened',
               title: 'Ticket reopened',
               body: input.reason,
            });
         });
         return { ok: true as const };
      }),
});
