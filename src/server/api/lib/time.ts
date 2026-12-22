import { type SQL, sql } from 'drizzle-orm';

/** Business timezone used for "today" boundaries (Bangladesh by default). */
export const APP_TIMEZONE = process.env.APP_TIMEZONE ?? 'Asia/Dhaka';

/** SQL expression: start of the current day in APP_TIMEZONE, as timestamptz. */
export const startOfToday = (): SQL =>
   sql`(date_trunc('day', now() at time zone ${APP_TIMEZONE}) at time zone ${APP_TIMEZONE})`;

/** Hours between two timestamptz expressions. */
export const hoursBetween = (from: SQL | unknown, to: SQL | unknown): SQL<number> =>
   sql<number>`extract(epoch from (${to} - ${from})) / 3600.0`;
