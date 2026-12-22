import { format } from 'date-fns';
import { z } from 'zod';

export const DESCRIPTION_MAX = 2000;

/** `<input type='datetime-local'>` value for a date. */
export const toDateTimeLocal = (date: Date) => format(date, "yyyy-MM-dd'T'HH:mm");

/** Form values of the create-ticket form. Select values are strings ('' = none). */
export const createTicketSchema = z
   .object({
      receiveSourceId: z.string(),
      receiveSourceInfo: z.string().trim().max(500, 'Source info must be at most 500 characters'),
      receivedAt: z
         .string()
         .min(1, 'Receive time is required')
         .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Enter a valid date and time'),
      incidentAt: z.date().nullable(),
      sourceEntityId: z.string(),
      manageEntityId: z.string(),
      categoryId: z.string(),
      natureId: z.string(),
      typeId: z.string(),
      severityId: z.string(),
      teamId: z.string().min(1, 'Assign a team'),
      description: z
         .string()
         .trim()
         .min(1, 'Description is required')
         .max(DESCRIPTION_MAX, `Description must be at most ${DESCRIPTION_MAX} characters`),
      preliminaryFindings: z.string().trim(),
      publicNote: z.string().trim(),
      privateNote: z.string().trim(),
      sendNotification: z.boolean(),
      sendEmail: z.boolean(),
   })
   .refine((v) => !v.incidentAt || v.incidentAt.getTime() <= new Date(v.receivedAt).getTime(), {
      message: 'Incident time must be before the receive time',
      path: ['incidentAt'],
   });

export type CreateTicketValues = z.infer<typeof createTicketSchema>;

/** Names of the string-valued fields (selects, text inputs). */
export type StringFieldName = {
   [K in keyof CreateTicketValues]: CreateTicketValues[K] extends string ? K : never;
}[keyof CreateTicketValues];
