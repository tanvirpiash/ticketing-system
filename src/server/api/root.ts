import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server';
import { activityRouter } from './routers/activity';
import { attachmentRouter } from './routers/attachment';
import { customerRouter } from './routers/customer';
import { dashboardRouter } from './routers/dashboard';
import {
   approvalActivityRouter,
   complaintSourceRouter,
   customerCategoryRouter,
   incidentCategoryRouter,
   incidentNatureRouter,
   incidentSeverityRouter,
   incidentTypeRouter,
   manageEntityRouter,
   processEventRouter,
   processInfoRouter,
   sourceEntityRouter,
} from './routers/lookup';
import { profileRouter } from './routers/profile';
import { taskRouter } from './routers/task';
import { teamMemberRouter, teamRouter } from './routers/team';
import { ticketRouter } from './routers/ticket';
import { userRouter } from './routers/user';
import { createCallerFactory, createTRPCRouter } from './trpc';

export const appRouter = createTRPCRouter({
   // configuration lookups (configure/admin/*)
   complaintSource: complaintSourceRouter,
   sourceEntity: sourceEntityRouter,
   manageEntity: manageEntityRouter,
   incidentCategory: incidentCategoryRouter,
   incidentNature: incidentNatureRouter,
   incidentType: incidentTypeRouter,
   incidentSeverity: incidentSeverityRouter,
   customerCategory: customerCategoryRouter,
   approvalActivity: approvalActivityRouter,
   processEvent: processEventRouter,
   processInfo: processInfoRouter,
   team: teamRouter,
   teamMember: teamMemberRouter,

   // domain
   customer: customerRouter,
   ticket: ticketRouter,
   task: taskRouter,
   activity: activityRouter,
   attachment: attachmentRouter,
   dashboard: dashboardRouter,

   // users
   user: userRouter,
   profile: profileRouter,
});

export type AppRouter = typeof appRouter;
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

export const createCaller = createCallerFactory(appRouter);
