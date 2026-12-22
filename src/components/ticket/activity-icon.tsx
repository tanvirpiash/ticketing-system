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
   created: { icon: TicketPlus, className: 'bg-blue-100 text-blue-700', label: 'Created' },
   note: { icon: MessageSquare, className: 'bg-slate-100 text-slate-700', label: 'Note' },
   updated: { icon: Pencil, className: 'bg-amber-100 text-amber-700', label: 'Updated' },
   forwarded: { icon: Forward, className: 'bg-indigo-100 text-indigo-700', label: 'Forwarded' },
   task_assigned: { icon: UserPlus, className: 'bg-sky-100 text-sky-700', label: 'Task assigned' },
   task_reassigned: {
      icon: UserRoundCog,
      className: 'bg-violet-100 text-violet-700',
      label: 'Task reassigned',
   },
   task_completed: {
      icon: CircleCheck,
      className: 'bg-emerald-100 text-emerald-700',
      label: 'Task completed',
   },
   file_uploaded: { icon: Paperclip, className: 'bg-teal-100 text-teal-700', label: 'File uploaded' },
   file_deleted: { icon: Trash2, className: 'bg-red-100 text-red-700', label: 'File deleted' },
   closed: { icon: CircleX, className: 'bg-slate-200 text-slate-700', label: 'Closed' },
   reopened: { icon: RotateCcw, className: 'bg-orange-100 text-orange-700', label: 'Reopened' },
};

export function activityLabel(type: ActivityType) {
   return config[type].label;
}

/** Round icon badge for an activity type (timeline bullet). */
export function ActivityIcon({ type, className }: { type: ActivityType; className?: string }) {
   const { icon: Icon, className: tone } = config[type];
   return (
      <span
         className={cn(
            'flex size-8 items-center justify-center rounded-full border border-white',
            tone,
            className,
         )}
         title={config[type].label}
      >
         <Icon className='size-4' />
      </span>
   );
}
