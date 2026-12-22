import { initTRPC, TRPCError } from '@trpc/server';
import { and, eq } from 'drizzle-orm';
import superjson from 'superjson';
import { ZodError, z } from 'zod';
import { auth } from '@/lib/auth';
import { db } from '@/server/db';
import { team, teamMember } from '@/server/db/schema';

export async function createTRPCContext(opts: { headers: Headers }) {
   const session = await auth.api.getSession({ headers: opts.headers });
   return { db, session, headers: opts.headers };
}

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<Context>().create({
   transformer: superjson,
   errorFormatter({ shape, error }) {
      return {
         ...shape,
         data: {
            ...shape.data,
            zodError: error.cause instanceof ZodError ? z.flattenError(error.cause) : null,
         },
      };
   },
});

export const createCallerFactory = t.createCallerFactory;
export const createTRPCRouter = t.router;

export const publicProcedure = t.procedure;

/** Requires a signed-in (and not banned) user; narrows `ctx.session`. */
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
   if (!ctx.session) throw new TRPCError({ code: 'UNAUTHORIZED' });
   return next({ ctx: { ...ctx, session: ctx.session, user: ctx.session.user } });
});

/** Requires the `admin` role (Better Auth admin plugin). */
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
   if (ctx.user.role !== 'admin') {
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
   }
   return next();
});

/** The active team the user belongs to (first active membership), or null. */
export async function getUserTeam(userId: string) {
   const [row] = await db
      .select({ id: team.id, name: team.name })
      .from(teamMember)
      .innerJoin(team, eq(team.id, teamMember.teamId))
      .where(and(eq(teamMember.userId, userId), eq(teamMember.isActive, true), eq(team.isActive, true)))
      .orderBy(teamMember.id)
      .limit(1);
   return row ?? null;
}

/** Common zod helpers. */
export const idInput = z.object({ id: z.coerce.number().int().positive() });
/**
 * Form-friendly optional id: '' / null -> null (clear), '12' -> 12.
 * An omitted key stays `undefined` so partial updates don't touch it.
 */
export const optionalId = z
   .union([z.coerce.number().int().positive(), z.literal(''), z.null()])
   .optional()
   .transform((v) => (v === undefined ? undefined : typeof v === 'number' ? v : null));

/** Optional text: trimmed; '' / null -> null (clear); omitted stays `undefined`. */
export const optionalText = z
   .string()
   .trim()
   .nullish()
   .transform((v) => (v === undefined ? undefined : v || null));
