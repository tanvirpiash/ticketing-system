import { relations, sql } from 'drizzle-orm';
import {
   boolean,
   customType,
   index,
   integer,
   numeric,
   pgEnum,
   pgSequence,
   pgTable,
   serial,
   text,
   timestamp,
   uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from './auth';

/* ------------------------------------------------------------------ */
/* Shared columns                                                      */
/* ------------------------------------------------------------------ */

const ts = (name: string) => timestamp(name, { withTimezone: true });

/** Audit + soft-status columns shared by every configurable table. */
const audit = () => ({
   notes: text('notes'),
   isActive: boolean('is_active').notNull().default(true),
   createdById: text('created_by_id').references(() => user.id, { onDelete: 'set null' }),
   createdAt: ts('created_at').notNull().defaultNow(),
   updatedById: text('updated_by_id').references(() => user.id, { onDelete: 'set null' }),
   updatedAt: ts('updated_at')
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
});

/** A simple configurable lookup list (name + optional description). */
const lookupTable = <const TName extends string>(tableName: TName) =>
   pgTable(tableName, {
      id: serial('id').primaryKey(),
      name: text('name').notNull(),
      description: text('description'),
      ...audit(),
   });

/* ------------------------------------------------------------------ */
/* Configuration lookups (configure/admin/*)                           */
/* ------------------------------------------------------------------ */

/** Where a complaint was received from (phone, email, walk-in...). */
export const complaintSource = lookupTable('complaint_source');
export const sourceEntity = lookupTable('source_entity');
export const manageEntity = lookupTable('manage_entity');
export const incidentCategory = lookupTable('incident_category');
export const incidentNature = lookupTable('incident_nature');
export const incidentType = lookupTable('incident_type');
export const customerCategory = lookupTable('customer_category');
export const approvalActivity = lookupTable('approval_activity');
export const processEvent = lookupTable('process_event');
export const processInfo = lookupTable('process_info');

export const severityLevel = pgEnum('severity_level', ['critical', 'moderate', 'mild']);

export const incidentSeverity = pgTable('incident_severity', {
   id: serial('id').primaryKey(),
   name: text('name').notNull(),
   level: severityLevel('level').notNull().default('moderate'),
   description: text('description'),
   ...audit(),
});

/* ------------------------------------------------------------------ */
/* Teams                                                               */
/* ------------------------------------------------------------------ */

export const team = pgTable('team', {
   id: serial('id').primaryKey(),
   name: text('name').notNull(),
   email: text('email'),
   description: text('description'),
   sourceEntityId: integer('source_entity_id').references(() => sourceEntity.id, {
      onDelete: 'set null',
   }),
   ...audit(),
});

export const teamMember = pgTable(
   'team_member',
   {
      id: serial('id').primaryKey(),
      teamId: integer('team_id')
         .notNull()
         .references(() => team.id, { onDelete: 'cascade' }),
      userId: text('user_id')
         .notNull()
         .references(() => user.id, { onDelete: 'cascade' }),
      ...audit(),
   },
   (t) => [
      uniqueIndex('team_member_team_user_uq').on(t.teamId, t.userId),
      index('team_member_user_idx').on(t.userId),
   ],
);

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

export const customer = pgTable(
   'customer',
   {
      id: serial('id').primaryKey(),
      clientCode: text('client_code').notNull(),
      branchCode: text('branch_code').notNull(),
      name: text('name').notNull(),
      headOfficeName: text('head_office_name'),
      categoryId: integer('category_id').references(() => customerCategory.id, {
         onDelete: 'set null',
      }),
      businessType: text('business_type'),
      branchGroup: text('branch_group'),
      phone: text('phone'),
      email: text('email'),
      address: text('address'),
      addressCode: text('address_code'),
      p2pAddress: text('p2p_address'),
      contactPersonName: text('contact_person_name'),
      ...audit(),
   },
   (t) => [
      uniqueIndex('customer_client_branch_uq').on(t.clientCode, t.branchCode),
      index('customer_name_idx').on(t.name),
   ],
);

export const customerService = pgTable(
   'customer_service',
   {
      id: serial('id').primaryKey(),
      customerId: integer('customer_id')
         .notNull()
         .references(() => customer.id, { onDelete: 'cascade' }),
      mediaName: text('media_name'),
      serviceName: text('service_name').notNull(),
      bts: text('bts'),
      ipAddress: text('ip_address'),
      subnetMask: text('subnet_mask'),
      gateway: text('gateway'),
      ...audit(),
   },
   (t) => [index('customer_service_customer_idx').on(t.customerId)],
);

/* ------------------------------------------------------------------ */
/* Tickets                                                             */
/* ------------------------------------------------------------------ */

export const ticketStatus = pgEnum('ticket_status', ['open', 'closed']);

export const ticketRefSeq = pgSequence('ticket_ref_seq', { startWith: 1000 });

export const ticket = pgTable(
   'ticket',
   {
      id: serial('id').primaryKey(),
      refNo: text('ref_no')
         .notNull()
         .unique()
         .default(sql`('TKT-' || lpad(nextval('ticket_ref_seq')::text, 6, '0'))`),
      customerId: integer('customer_id')
         .notNull()
         .references(() => customer.id, { onDelete: 'restrict' }),
      status: ticketStatus('status').notNull().default('open'),

      // how / when it was received
      receivedById: text('received_by_id').references(() => user.id, { onDelete: 'set null' }),
      receiveSourceId: integer('receive_source_id').references(() => complaintSource.id),
      receiveSourceInfo: text('receive_source_info'),
      receivedAt: ts('received_at').notNull().defaultNow(),
      incidentAt: ts('incident_at'),

      // classification
      sourceEntityId: integer('source_entity_id').references(() => sourceEntity.id),
      manageEntityId: integer('manage_entity_id').references(() => manageEntity.id),
      categoryId: integer('category_id').references(() => incidentCategory.id),
      natureId: integer('nature_id').references(() => incidentNature.id),
      typeId: integer('type_id').references(() => incidentType.id),
      severityId: integer('severity_id').references(() => incidentSeverity.id),
      teamId: integer('team_id').references(() => team.id),

      description: text('description').notNull(),
      preliminaryFindings: text('preliminary_findings'),
      sendNotification: boolean('send_notification').notNull().default(false),
      sendEmail: boolean('send_email').notNull().default(false),

      closedAt: ts('closed_at'),
      closedById: text('closed_by_id').references(() => user.id, { onDelete: 'set null' }),
      closeReason: text('close_reason'),

      createdAt: ts('created_at').notNull().defaultNow(),
      updatedById: text('updated_by_id').references(() => user.id, { onDelete: 'set null' }),
      updatedAt: ts('updated_at')
         .notNull()
         .defaultNow()
         .$onUpdate(() => new Date()),
   },
   (t) => [
      index('ticket_team_status_idx').on(t.teamId, t.status),
      index('ticket_customer_idx').on(t.customerId),
      index('ticket_created_at_idx').on(t.createdAt),
      index('ticket_closed_by_idx').on(t.closedById),
   ],
);

export const taskStatus = pgEnum('task_status', ['open', 'completed']);

export const ticketTask = pgTable(
   'ticket_task',
   {
      id: serial('id').primaryKey(),
      ticketId: integer('ticket_id')
         .notNull()
         .references(() => ticket.id, { onDelete: 'cascade' }),
      teamId: integer('team_id').references(() => team.id),
      assigneeId: text('assignee_id').references(() => user.id, { onDelete: 'set null' }),
      assignedById: text('assigned_by_id').references(() => user.id, { onDelete: 'set null' }),
      description: text('description').notNull(),
      estimatedHours: numeric('estimated_hours', { precision: 6, scale: 2, mode: 'number' }),
      notes: text('notes'),
      status: taskStatus('status').notNull().default('open'),
      completedAt: ts('completed_at'),
      createdAt: ts('created_at').notNull().defaultNow(),
      updatedAt: ts('updated_at')
         .notNull()
         .defaultNow()
         .$onUpdate(() => new Date()),
   },
   (t) => [
      index('ticket_task_ticket_idx').on(t.ticketId),
      index('ticket_task_assignee_idx').on(t.assigneeId, t.status),
   ],
);

export const activityType = pgEnum('activity_type', [
   'created',
   'note',
   'updated',
   'forwarded',
   'task_assigned',
   'task_reassigned',
   'task_completed',
   'file_uploaded',
   'file_deleted',
   'closed',
   'reopened',
]);

/** Timeline of everything that happened on a ticket (drives Activities + Notes). */
export const ticketActivity = pgTable(
   'ticket_activity',
   {
      id: serial('id').primaryKey(),
      ticketId: integer('ticket_id')
         .notNull()
         .references(() => ticket.id, { onDelete: 'cascade' }),
      actorId: text('actor_id').references(() => user.id, { onDelete: 'set null' }),
      type: activityType('type').notNull(),
      title: text('title').notNull(),
      body: text('body'),
      isPrivate: boolean('is_private').notNull().default(false),
      createdAt: ts('created_at').notNull().defaultNow(),
   },
   (t) => [index('ticket_activity_ticket_idx').on(t.ticketId, t.createdAt)],
);

const bytea = customType<{ data: Uint8Array; driverData: Uint8Array }>({
   dataType: () => 'bytea',
});

export const ticketAttachment = pgTable(
   'ticket_attachment',
   {
      id: serial('id').primaryKey(),
      ticketId: integer('ticket_id')
         .notNull()
         .references(() => ticket.id, { onDelete: 'cascade' }),
      fileName: text('file_name').notNull(),
      mimeType: text('mime_type').notNull(),
      size: integer('size').notNull(),
      data: bytea('data').notNull(),
      notes: text('notes'),
      uploadedById: text('uploaded_by_id').references(() => user.id, { onDelete: 'set null' }),
      createdAt: ts('created_at').notNull().defaultNow(),
   },
   (t) => [index('ticket_attachment_ticket_idx').on(t.ticketId)],
);

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export const academicQualification = pgTable(
   'academic_qualification',
   {
      id: serial('id').primaryKey(),
      userId: text('user_id')
         .notNull()
         .references(() => user.id, { onDelete: 'cascade' }),
      degree: text('degree').notNull(),
      institution: text('institution').notNull(),
      boardOrUniversity: text('board_or_university'),
      majorIn: text('major_in'),
      grade: text('grade'),
      cgpa: numeric('cgpa', { precision: 4, scale: 2, mode: 'number' }),
      passingYear: text('passing_year'),
      courseDurationYears: integer('course_duration_years'),
      achievement: text('achievement'),
      createdAt: ts('created_at').notNull().defaultNow(),
      updatedAt: ts('updated_at')
         .notNull()
         .defaultNow()
         .$onUpdate(() => new Date()),
   },
   (t) => [index('academic_qualification_user_idx').on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Relations (for db.query.*)                                          */
/* ------------------------------------------------------------------ */

export const teamRelations = relations(team, ({ one, many }) => ({
   sourceEntity: one(sourceEntity, { fields: [team.sourceEntityId], references: [sourceEntity.id] }),
   members: many(teamMember),
}));

export const teamMemberRelations = relations(teamMember, ({ one }) => ({
   team: one(team, { fields: [teamMember.teamId], references: [team.id] }),
   user: one(user, { fields: [teamMember.userId], references: [user.id] }),
}));

export const customerRelations = relations(customer, ({ one, many }) => ({
   category: one(customerCategory, {
      fields: [customer.categoryId],
      references: [customerCategory.id],
   }),
   services: many(customerService),
   tickets: many(ticket),
}));

export const customerServiceRelations = relations(customerService, ({ one }) => ({
   customer: one(customer, { fields: [customerService.customerId], references: [customer.id] }),
}));

export const ticketRelations = relations(ticket, ({ one, many }) => ({
   customer: one(customer, { fields: [ticket.customerId], references: [customer.id] }),
   team: one(team, { fields: [ticket.teamId], references: [team.id] }),
   tasks: many(ticketTask),
   activities: many(ticketActivity),
   attachments: many(ticketAttachment),
}));

export const ticketTaskRelations = relations(ticketTask, ({ one }) => ({
   ticket: one(ticket, { fields: [ticketTask.ticketId], references: [ticket.id] }),
}));

export const ticketActivityRelations = relations(ticketActivity, ({ one }) => ({
   ticket: one(ticket, { fields: [ticketActivity.ticketId], references: [ticket.id] }),
}));

export const ticketAttachmentRelations = relations(ticketAttachment, ({ one }) => ({
   ticket: one(ticket, { fields: [ticketAttachment.ticketId], references: [ticket.id] }),
}));
