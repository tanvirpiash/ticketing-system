import { TRPCError } from '@trpc/server';
import { getTableColumns } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { user } from '@/server/db/schema';

/** Aliased user tables for joining "created by" / "updated by" names. */
export const createdByUser = alias(user, 'created_by_user');
export const updatedByUser = alias(user, 'updated_by_user');

export const auditNames = {
   createdByName: createdByUser.name,
   updatedByName: updatedByUser.name,
};

export { getTableColumns };

/** Postgres error code from a driver error (PGlite / Neon), possibly wrapped by Drizzle. */
function pgCode(err: unknown): string | undefined {
   let cur: unknown = err;
   for (let i = 0; i < 4 && cur && typeof cur === 'object'; i++) {
      const code = (cur as { code?: unknown }).code;
      if (typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code)) return code;
      cur = (cur as { cause?: unknown }).cause;
   }
   return undefined;
}

/** Map well-known Postgres errors to user-friendly tRPC errors. */
export function rethrowDbError(err: unknown, what = 'record'): never {
   const code = pgCode(err);
   if (code === '23503') {
      throw new TRPCError({
         code: 'CONFLICT',
         message: `This ${what} is in use and cannot be deleted. Mark it inactive instead.`,
         cause: err,
      });
   }
   if (code === '23505') {
      throw new TRPCError({
         code: 'CONFLICT',
         message: `A ${what} with these values already exists.`,
         cause: err,
      });
   }
   throw err;
}

export function notFound(what: string): never {
   throw new TRPCError({ code: 'NOT_FOUND', message: `${what} not found` });
}
