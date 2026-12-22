import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { user } from '@/server/db/schema';
import { createTRPCRouter, getUserTeam, optionalText, protectedProcedure } from '../trpc';

export const userRouter = createTRPCRouter({
   /** Signed-in user with role and team. */
   me: protectedProcedure.query(async ({ ctx }) => {
      const team = await getUserTeam(ctx.user.id);
      const u = ctx.user;
      return {
         id: u.id,
         name: u.name,
         email: u.email,
         username: u.username ?? null,
         image: u.image ?? null,
         role: u.role ?? 'user',
         employeeId: u.employeeId ?? null,
         designation: u.designation ?? null,
         department: u.department ?? null,
         phone: u.phone ?? null,
         team,
      };
   }),

   /** All non-banned users for pickers (e.g. adding team members). */
   options: protectedProcedure.query(({ ctx }) =>
      ctx.db
         .select({ id: user.id, name: user.name, username: user.username, email: user.email })
         .from(user)
         .where(eq(user.banned, false))
         .orderBy(asc(user.name)),
   ),

   /** Update own profile details. */
   updateProfile: protectedProcedure
      .input(
         z.object({
            name: z.string().trim().min(1).max(200).optional(),
            designation: optionalText,
            department: optionalText,
            phone: optionalText,
         }),
      )
      .mutation(async ({ ctx, input }) => {
         const [row] = await ctx.db.update(user).set(input).where(eq(user.id, ctx.user.id)).returning({
            id: user.id,
         });
         return row;
      }),
});
