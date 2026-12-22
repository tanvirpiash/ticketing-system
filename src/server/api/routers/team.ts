import { TRPCError } from '@trpc/server';
import { and, asc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { sourceEntity, team, teamMember, user } from '@/server/db/schema';
import { auditNames, createdByUser, notFound, rethrowDbError, updatedByUser } from '../lib/audit';
import {
   adminProcedure,
   createTRPCRouter,
   getUserTeam,
   idInput,
   optionalId,
   optionalText,
   protectedProcedure,
} from '../trpc';

const teamFields = z.object({
   name: z.string().trim().min(1, 'Team name is required').max(200),
   email: z
      .union([z.email(), z.literal('')])
      .nullish()
      .transform((v) => v || null),
   description: optionalText,
   sourceEntityId: optionalId,
   notes: optionalText,
   isActive: z.boolean().optional(),
});

export const teamRouter = createTRPCRouter({
   list: protectedProcedure.query(({ ctx }) =>
      ctx.db
         .select({
            id: team.id,
            name: team.name,
            email: team.email,
            description: team.description,
            sourceEntityId: team.sourceEntityId,
            sourceEntityName: sourceEntity.name,
            notes: team.notes,
            isActive: team.isActive,
            createdAt: team.createdAt,
            updatedAt: team.updatedAt,
            ...auditNames,
         })
         .from(team)
         .leftJoin(sourceEntity, eq(sourceEntity.id, team.sourceEntityId))
         .leftJoin(createdByUser, eq(createdByUser.id, team.createdById))
         .leftJoin(updatedByUser, eq(updatedByUser.id, team.updatedById))
         .orderBy(asc(team.id)),
   ),

   /** Active teams for selects. `excludeId` hides e.g. the ticket's current team. */
   options: protectedProcedure
      .input(z.object({ excludeId: z.number().int().optional() }).optional())
      .query(({ ctx, input }) =>
         ctx.db
            .select({ id: team.id, name: team.name })
            .from(team)
            .where(and(eq(team.isActive, true), input?.excludeId ? ne(team.id, input.excludeId) : undefined))
            .orderBy(asc(team.name)),
      ),

   /** The signed-in user's team (or null when not in a team). */
   mine: protectedProcedure.query(({ ctx }) => getUserTeam(ctx.user.id)),

   create: adminProcedure.input(teamFields).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .insert(team)
         .values({ ...input, createdById: ctx.user.id, updatedById: ctx.user.id })
         .returning()
         .catch((e: unknown) => rethrowDbError(e, 'team'));
      return row;
   }),

   update: adminProcedure
      .input(idInput.extend(teamFields.partial().shape))
      .mutation(async ({ ctx, input: { id, ...values } }) => {
         const [row] = await ctx.db
            .update(team)
            .set({ ...values, updatedById: ctx.user.id })
            .where(eq(team.id, id))
            .returning();
         return row ?? notFound('Team');
      }),

   delete: adminProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .delete(team)
         .where(eq(team.id, input.id))
         .returning({ id: team.id })
         .catch((e: unknown) => rethrowDbError(e, 'team'));
      return row ?? notFound('Team');
   }),
});

const memberFields = z.object({
   teamId: z.coerce.number().int().positive(),
   userId: z.string().min(1, 'User is required'),
   notes: optionalText,
   isActive: z.boolean().optional(),
});

export const teamMemberRouter = createTRPCRouter({
   list: protectedProcedure
      .input(z.object({ teamId: z.number().int().optional() }).optional())
      .query(({ ctx, input }) =>
         ctx.db
            .select({
               id: teamMember.id,
               teamId: teamMember.teamId,
               teamName: team.name,
               userId: teamMember.userId,
               userName: user.name,
               username: user.username,
               email: user.email,
               notes: teamMember.notes,
               isActive: teamMember.isActive,
               createdAt: teamMember.createdAt,
               updatedAt: teamMember.updatedAt,
               ...auditNames,
            })
            .from(teamMember)
            .innerJoin(team, eq(team.id, teamMember.teamId))
            .innerJoin(user, eq(user.id, teamMember.userId))
            .leftJoin(createdByUser, eq(createdByUser.id, teamMember.createdById))
            .leftJoin(updatedByUser, eq(updatedByUser.id, teamMember.updatedById))
            .where(input?.teamId ? eq(teamMember.teamId, input.teamId) : undefined)
            .orderBy(asc(team.name), asc(user.name)),
      ),

   /** Active members of a team as select options (`value` = user id). */
   options: protectedProcedure
      .input(z.object({ teamId: z.number().int().positive() }))
      .query(({ ctx, input }) =>
         ctx.db
            .select({ id: user.id, name: user.name, username: user.username })
            .from(teamMember)
            .innerJoin(user, eq(user.id, teamMember.userId))
            .where(and(eq(teamMember.teamId, input.teamId), eq(teamMember.isActive, true)))
            .orderBy(asc(user.name)),
      ),

   create: adminProcedure.input(memberFields).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .insert(teamMember)
         .values({ ...input, createdById: ctx.user.id, updatedById: ctx.user.id })
         .returning()
         .catch((e: unknown) => rethrowDbError(e, 'team member'));
      return row;
   }),

   update: adminProcedure
      .input(idInput.extend(memberFields.partial().shape))
      .mutation(async ({ ctx, input: { id, ...values } }) => {
         const [row] = await ctx.db
            .update(teamMember)
            .set({ ...values, updatedById: ctx.user.id })
            .where(eq(teamMember.id, id))
            .returning()
            .catch((e: unknown) => rethrowDbError(e, 'team member'));
         return row ?? notFound('Team member');
      }),

   delete: adminProcedure.input(idInput).mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
         .delete(teamMember)
         .where(eq(teamMember.id, input.id))
         .returning({ id: teamMember.id });
      if (!row) throw new TRPCError({ code: 'NOT_FOUND', message: 'Team member not found' });
      return row;
   }),
});
