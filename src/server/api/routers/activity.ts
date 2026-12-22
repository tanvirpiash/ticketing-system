import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { activityType, ticketActivity, user } from '@/server/db/schema';
import { createTRPCRouter, protectedProcedure } from '../trpc';

export const activityRouter = createTRPCRouter({
   /** Ticket timeline, newest first. Pass `types: ['note']` for the Notes tab. */
   listByTicket: protectedProcedure
      .input(
         z.object({
            ticketId: z.number().int().positive(),
            types: z.array(z.enum(activityType.enumValues)).optional(),
         }),
      )
      .query(({ ctx, input }) =>
         ctx.db
            .select({
               id: ticketActivity.id,
               type: ticketActivity.type,
               title: ticketActivity.title,
               body: ticketActivity.body,
               isPrivate: ticketActivity.isPrivate,
               createdAt: ticketActivity.createdAt,
               actorId: ticketActivity.actorId,
               actorName: user.name,
               actorImage: user.image,
            })
            .from(ticketActivity)
            .leftJoin(user, eq(user.id, ticketActivity.actorId))
            .where(
               and(
                  eq(ticketActivity.ticketId, input.ticketId),
                  input.types?.length ? inArray(ticketActivity.type, input.types) : undefined,
               ),
            )
            .orderBy(desc(ticketActivity.createdAt), desc(ticketActivity.id)),
      ),
});
