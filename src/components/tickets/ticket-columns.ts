/** Column ids of `TicketsTable` + per-view default-visible presets (server-safe module). */
export const TICKET_COLUMN_IDS = [
   'refNo',
   'customer',
   'description',
   'categoryName',
   'natureName',
   'typeName',
   'severity',
   'status',
   'teamName',
   'assignees',
   'createdByName',
   'createdAt',
   'waitingTime',
   'closedByName',
   'closedAt',
] as const;

export type TicketColumnId = (typeof TICKET_COLUMN_IDS)[number];

/** Default visible columns for the open-ticket views (team / assigned / unassigned). */
export const OPEN_TICKET_COLUMNS: readonly TicketColumnId[] = [
   'refNo',
   'customer',
   'description',
   'categoryName',
   'severity',
   'status',
   'teamName',
   'assignees',
   'createdByName',
   'createdAt',
   'waitingTime',
];

/** Default visible columns for the resolved views. */
export const RESOLVED_TICKET_COLUMNS: readonly TicketColumnId[] = [
   'refNo',
   'customer',
   'description',
   'categoryName',
   'severity',
   'status',
   'teamName',
   'createdAt',
   'waitingTime',
   'closedByName',
   'closedAt',
];
