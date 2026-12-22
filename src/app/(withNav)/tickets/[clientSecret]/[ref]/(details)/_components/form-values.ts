import type { TicketDetail } from '@/components/ticket/use-ticket';
import type { RouterInputs } from '@/server/api/root';

export const idFields = [
   'receiveSourceId',
   'sourceEntityId',
   'manageEntityId',
   'categoryId',
   'natureId',
   'typeId',
   'severityId',
] as const;

type IdField = (typeof idFields)[number];

export type TicketFormValues = Record<IdField, string> & {
   receiveSourceInfo: string;
   incidentAt: Date | null;
   description: string;
   preliminaryFindings: string;
   sendNotification: boolean;
   sendEmail: boolean;
};

export type TicketPatch = Omit<RouterInputs['ticket']['update'], 'id'>;

const idValue = (id: number | null) => (id == null ? '' : String(id));

export function toFormValues(t: TicketDetail): TicketFormValues {
   return {
      receiveSourceId: idValue(t.receiveSourceId),
      sourceEntityId: idValue(t.sourceEntityId),
      manageEntityId: idValue(t.manageEntityId),
      categoryId: idValue(t.categoryId),
      natureId: idValue(t.natureId),
      typeId: idValue(t.typeId),
      severityId: idValue(t.severityId),
      receiveSourceInfo: t.receiveSourceInfo ?? '',
      incidentAt: t.incidentAt,
      description: t.description,
      preliminaryFindings: t.preliminaryFindings ?? '',
      sendNotification: t.sendNotification,
      sendEmail: t.sendEmail,
   };
}

/** Only the fields that differ from the saved ticket, in `ticket.update` input shape. */
export function diffValues(initial: TicketFormValues, next: TicketFormValues): TicketPatch {
   const patch: TicketPatch = {};
   for (const key of idFields) {
      if (next[key] !== initial[key]) patch[key] = next[key] === '' ? null : next[key];
   }
   if (next.receiveSourceInfo.trim() !== initial.receiveSourceInfo) {
      patch.receiveSourceInfo = next.receiveSourceInfo.trim() || null;
   }
   if (next.preliminaryFindings.trim() !== initial.preliminaryFindings) {
      patch.preliminaryFindings = next.preliminaryFindings.trim() || null;
   }
   if (next.description.trim() !== initial.description) patch.description = next.description.trim();
   if ((next.incidentAt?.getTime() ?? null) !== (initial.incidentAt?.getTime() ?? null)) {
      patch.incidentAt = next.incidentAt;
   }
   if (next.sendNotification !== initial.sendNotification) patch.sendNotification = next.sendNotification;
   if (next.sendEmail !== initial.sendEmail) patch.sendEmail = next.sendEmail;
   return patch;
}
