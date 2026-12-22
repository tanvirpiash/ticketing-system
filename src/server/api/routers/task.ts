import { TRPCError } from '@trpc/server';
import { and, asc, eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { z } from 'zod';
import type { Db } from '@/server/db';
import { team, teamMember, ticket, ticketActivity, ticketTask, user } from '@/server/db/schema';
import { notFound } from '../lib/audit';
import { createTRPCRouter, optionalText, protectedProcedure } from '../trpc';

const assignee = alias(user, 'assignee');
const assignedBy = alias(user, 'assigned_by');

async function assertTeamMember(db: Db, teamId: number, userId: string) {
   const [m] = await db
      .select({ id: teamMember.id, name: user.name })
      .from(teamMember)
      .innerJoin(user, eq(user.id, teamMember.userId))
      .where(and(eq(teamMember.teamId, teamId), eq(teamMember.userId, userId), eq(teamMember.isActive, true)))
      .limit(1);
   if (!m)
      throw new TRPCError({
         code: 'BAD_REQUEST',
         message: 'The assignee is not an active member of the team.',
      });
   return m;
}

async function loadTaskForAction(db: Db, taskId: number, actor: { id: string; role?: string | null }) {
   const [task] = await db.select().from(ticketTask).where(eq(ticketTask.id, taskId)).limit(1);
   if (!task) notFound('Task');
   if (task.status !== 'open')
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'This task is already completed.' });
   if (task.assigneeId !== actor.id && actor.role !== 'admin') {
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Only the assignee can update this task.' });
   }
   return task;
}

export const taskRouter = createTRPCRouter({
   listByTicket: protectedProcedure
      .input(z.object({ ticketId: z.number().int().positive() }))
      .query(({ ctx, input }) =>
         ctx.db
            .select({
               id: ticketTask.id,
               ticketId: ticketTask.ticketId,
               description: ticketTask.description,
               estimatedHours: ticketTask.estimatedHours,
               notes: ticketTask.notes,
               status: ticketTask.status,
               completedAt: ticketTask.completedAt,
               createdAt: ticketTask.createdAt,
               teamId: ticketTask.teamId,
               teamName: team.name,
               assigneeId: ticketTask.assigneeId,
               assigneeName: assignee.name,
               assignedById: ticketTask.assignedById,
               assignedByName: assignedBy.name,
            })
            .from(ticketTask)
            .leftJoin(team, eq(team.id, ticketTask.teamId))
            .leftJoin(assignee, eq(assignee.id, ticketTask.assigneeId))
            .leftJoin(assignedBy, eq(assignedBy.id, ticketTask.assignedById))
            .where(eq(ticketTask.ticketId, input.ticketId))
            .orderBy(asc(ticketTask.createdAt)),
      ),

   /** Assign a task on an open ticket to a member of the ticket's team. */
   create: protectedProcedure
      .input(
         z.object({
            ticketId: z.number().int().positive(),
            assigneeId: z.string().min(1, 'Choose an assignee'),
            description: z.string().trim().min(1, 'Task description is required').max(2000),
            estimatedHours: z.coerce.number().positive().max(9999).nullish(),
            notes: optionalText,
         }),
      )
      .mutation(async ({ ctx, input }) => {
         const [t] = await ctx.db.select().from(ticket).where(eq(ticket.id, input.ticketId)).limit(1);
         if (!t) notFound('Ticket');
         if (t.status !== 'open')
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'This ticket is closed.' });
         if (!t.teamId)
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'Assign the ticket to a team first.' });
         const member = await assertTeamMember(ctx.db, t.teamId, input.assigneeId);

         return ctx.db.transaction(async (tx) => {
            const [task] = await tx
               .insert(ticketTask)
               .values({ ...input, teamId: t.teamId, assignedById: ctx.user.id })
               .returning();
            await tx.insert(ticketActivity).values({
               ticketId: t.id,
               actorId: ctx.user.id,
               type: 'task_assigned',
               title: `Task assigned to ${member.name}`,
               body: input.description,
            });
            return task!;
         });
      }),

   /** Hand the task to another member of the same team. */
   reassign: protectedProcedure
      .input(
         z.object({
            taskId: z.number().int().positive(),
            assigneeId: z.string().min(1),
            note: optionalText,
         }),
      )
      .mutation(async ({ ctx, input }) => {
         const task = await loadTaskForAction(ctx.db, input.taskId, ctx.user);
         if (!task.teamId) throw new TRPCError({ code: 'BAD_REQUEST', message: 'Task has no team.' });
         if (task.assigneeId === input.assigneeId) {
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'The task is already assigned to this user.',
            });
         }
         const member = await assertTeamMember(ctx.db, task.teamId, input.assigneeId);
         await ctx.db.transaction(async (tx) => {
            await tx
               .update(ticketTask)
               .set({ assigneeId: input.assigneeId, notes: input.note ?? task.notes })
               .where(eq(ticketTask.id, task.id));
            await tx.insert(ticketActivity).values({
               ticketId: task.ticketId,
               actorId: ctx.user.id,
               type: 'task_reassigned',
               title: `Task #${task.id} forwarded to ${member.name}`,
               body: input.note,
            });
         });
         return { ok: true as const };
      }),

   complete: protectedProcedure
      .input(z.object({ taskId: z.number().int().positive(), note: optionalText }))
      .mutation(async ({ ctx, input }) => {
         const task = await loadTaskForAction(ctx.db, input.taskId, ctx.user);
         await ctx.db.transaction(async (tx) => {
            await tx
               .update(ticketTask)
               .set({ status: 'completed', completedAt: new Date(), notes: input.note ?? task.notes })
               .where(eq(ticketTask.id, task.id));
            await tx.insert(ticketActivity).values({
               ticketId: task.ticketId,
               actorId: ctx.user.id,
               type: 'task_completed',
               title: `Task #${task.id} completed`,
               body: input.note,
            });
         });
         return { ok: true as const };
      }),
});
