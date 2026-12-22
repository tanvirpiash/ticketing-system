import { and, avg, count, countDistinct, eq, gte, isNotNull, notExists, type SQL, sql } from 'drizzle-orm';
import type { Db } from '@/server/db';
import { incidentSeverity, ticket, ticketTask } from '@/server/db/schema';
import { hoursBetween, startOfToday } from '../lib/time';
import { createTRPCRouter, getUserTeam, protectedProcedure } from '../trpc';

export type SeverityCounts = { total: number; critical: number; moderate: number; mild: number };

const levelCount = (level: string) =>
   sql<number>`count(*) filter (where ${incidentSeverity.level} = ${level})::int`;

async function severityCounts(db: Db, where: SQL | undefined): Promise<SeverityCounts> {
   const [row] = await db
      .select({
         total: sql<number>`count(*)::int`,
         critical: levelCount('critical'),
         moderate: levelCount('moderate'),
         mild: levelCount('mild'),
      })
      .from(ticket)
      .leftJoin(incidentSeverity, eq(incidentSeverity.id, ticket.severityId))
      .where(where);
   return row ?? { total: 0, critical: 0, moderate: 0, mild: 0 };
}

const toNumber = (v: unknown) => (v == null ? null : Math.round(Number(v) * 10) / 10);

export const dashboardRouter = createTRPCRouter({
   /** Everything the home dashboard needs, in one round trip. */
   overview: protectedProcedure.query(async ({ ctx }) => {
      const { db } = ctx;
      const me = ctx.user.id;
      const today = startOfToday();
      const myTeam = await getUserTeam(me);

      const noOpenTask = notExists(
         db
            .select({ one: sql`1` })
            .from(ticketTask)
            .where(and(eq(ticketTask.ticketId, ticket.id), eq(ticketTask.status, 'open'))),
      );

      const [
         assignedTotal,
         assignedToday,
         resolvedTotal,
         resolvedToday,
         myAvg,
         globals,
         responseAvg,
         teamOpen,
         teamAll,
         unassigned,
         createdToday,
      ] = await Promise.all([
         db
            .select({ n: countDistinct(ticketTask.ticketId) })
            .from(ticketTask)
            .where(eq(ticketTask.assigneeId, me)),
         db
            .select({ n: countDistinct(ticketTask.ticketId) })
            .from(ticketTask)
            .where(and(eq(ticketTask.assigneeId, me), gte(ticketTask.createdAt, today))),
         db.select({ n: count() }).from(ticket).where(eq(ticket.closedById, me)),
         db
            .select({ n: count() })
            .from(ticket)
            .where(and(eq(ticket.closedById, me), gte(ticket.closedAt, today))),
         db
            .select({ hours: avg(hoursBetween(ticket.createdAt, ticket.closedAt)) })
            .from(ticket)
            .where(and(eq(ticket.closedById, me), isNotNull(ticket.closedAt))),
         db
            .select({
               total: count(),
               closed: sql<number>`count(*) filter (where ${ticket.status} = 'closed')::int`,
               avgResolveHours: sql<
                  string | null
               >`avg(${hoursBetween(ticket.createdAt, ticket.closedAt)}) filter (where ${ticket.closedAt} is not null)`,
            })
            .from(ticket),
         // response time = ticket creation -> first task assigned
         db
            .select({
               hours: sql<string | null>`avg(${hoursBetween(ticket.createdAt, sql`first_task.created_at`)})`,
            })
            .from(ticket)
            .innerJoin(
               sql`lateral (select min(${ticketTask.createdAt}) as created_at from ${ticketTask} where ${ticketTask.ticketId} = ${ticket.id}) first_task`,
               sql`first_task.created_at is not null`,
            ),
         myTeam ? severityCounts(db, and(eq(ticket.teamId, myTeam.id), eq(ticket.status, 'open'))) : null,
         myTeam ? severityCounts(db, eq(ticket.teamId, myTeam.id)) : null,
         severityCounts(db, and(eq(ticket.status, 'open'), noOpenTask)),
         severityCounts(db, and(eq(ticket.receivedById, me), gte(ticket.createdAt, today))),
      ]);

      return {
         team: myTeam,
         assignedToMe: { today: assignedToday[0]?.n ?? 0, total: assignedTotal[0]?.n ?? 0 },
         resolvedByMe: {
            today: resolvedToday[0]?.n ?? 0,
            total: resolvedTotal[0]?.n ?? 0,
            avgResolveHours: toNumber(myAvg[0]?.hours),
         },
         teamOpen,
         teamAll,
         unassigned,
         createdByMeToday: createdToday,
         totals: {
            tickets: globals[0]?.total ?? 0,
            closed: globals[0]?.closed ?? 0,
            avgResolveHours: toNumber(globals[0]?.avgResolveHours),
            avgResponseHours: toNumber(responseAvg[0]?.hours),
         },
      };
   }),
});
