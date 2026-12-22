import {
   CircleCheck,
   CircleX,
   Forward,
   type LucideIcon,
   MessageSquare,
   Paperclip,
   Pencil,
   RotateCcw,
   TicketPlus,
   Trash2,
   UserPlus,
   UserRoundCog,
} from 'lucide-react';
import type { RouterOutputs } from '@/server/api/root';
import { cn } from '@/lib/utils';

export type ActivityType = RouterOutputs['activity']['listByTicket'][number]['type'];

const config: Record<ActivityType, { icon: LucideIcon; className: string; label: string }> = {
   created: { icon: TicketPlus, className: 'bg-primary/10 text-primary', label: 'Created' },
   note: { icon: MessageSquare, className: 'bg-muted text-muted-foreground', label: 'Note' },
   updated: { icon: Pencil, className: 'bg-warning/10 text-warning', label: 'Updated' },
   forwarded: { icon: Forward, className: 'bg-info/10 text-info', label: 'Forwarded' },
   task_assigned: { icon: UserPlus, className: 'bg-info/10 text-info', label: 'Task assigned' },
   task_reassigned: {
      icon: UserRoundCog,
      className: 'bg-info/10 text-info',
      label: 'Task reassigned',
   },
   task_completed: {
      icon: CircleCheck,
      className: 'bg-success/10 text-success',
      label: 'Task completed',
   },
   file_uploaded: { icon: Paperclip, className: 'bg-primary/10 text-primary', label: 'File uploaded' },
   file_deleted: { icon: Trash2, className: 'bg-destructive/10 text-destructive', label: 'File deleted' },
   closed: { icon: CircleX, className: 'bg-muted text-foreground', label: 'Closed' },
   reopened: { icon: RotateCcw, className: 'bg-warning/10 text-warning', label: 'Reopened' },
};

export function activityLabel(type: ActivityType) {
   return config[type].label;
}

/** Round icon badge for an activity type (timeline bullet). Opaque so it can sit on a timeline rail. */
export function ActivityIcon({ type, className }: { type: ActivityType; className?: string }) {
   const { icon: Icon, className: tone } = config[type];
   return (
      <span className={cn('flex size-8 rounded-full bg-card', className)} title={config[type].label}>
         <span className={cn('flex size-full items-center justify-center rounded-full', tone)}>
            <Icon className='size-3.5' aria-hidden />
         </span>
      </span>
   );
}
