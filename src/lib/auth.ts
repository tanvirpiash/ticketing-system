import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { nextCookies } from 'better-auth/next-js';
import { admin, username } from 'better-auth/plugins';
import { env } from '@/env';
import { db } from '@/server/db';
import * as schema from '@/server/db/schema/auth';

export const auth = betterAuth({
   secret: env.BETTER_AUTH_SECRET,
   baseURL: env.BETTER_AUTH_URL,
   database: drizzleAdapter(db, { provider: 'pg', schema }),
   emailAndPassword: {
      enabled: true,
      // Internal tool: accounts are created by admins (Configure → Users), not self sign-up.
      disableSignUp: true,
      minPasswordLength: 8,
   },
   session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh daily
      cookieCache: { enabled: true, maxAge: 5 * 60 },
   },
   user: {
      additionalFields: {
         employeeId: { type: 'string', required: false },
         designation: { type: 'string', required: false },
         department: { type: 'string', required: false },
         phone: { type: 'string', required: false },
      },
   },
   plugins: [username(), admin({ defaultRole: 'user', adminRoles: ['admin'] }), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session['user'];
