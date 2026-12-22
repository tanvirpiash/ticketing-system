'use client';

import * as React from 'react';
import { DayPicker, type PropsBase } from 'react-day-picker';

import { calendarClassNames, calendarComponents } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type CalendarWithTimeProps = Omit<PropsBase, 'mode' | 'required' | 'selected' | 'onSelect' | 'footer'> & {
   /** Selected date-time. */
   selected?: Date | undefined;
   /** Called with the new date-time whenever the day or the time changes. */
   onSelect: (date: Date | undefined) => void;
};

function toTimeString(date: Date | undefined): string {
   if (!date) return '00:00';
   return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function withTime(date: Date, time: string): Date {
   const [hours = 0, minutes = 0] = time.split(':').map((part) => Number.parseInt(part, 10) || 0);
   return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);
}

/**
 * Single-date calendar with an `<input type="time">` footer.
 *
 * Replaces the old `form`/`field`/`setSelected` API: wire `onSelect` to your state and/or
 * `field.onChange` (e.g. `onSelect={(d) => field.onChange(d?.toISOString())}`).
 */
function CalendarWithTime({
   className,
   classNames,
   components,
   showOutsideDays = true,
   selected,
   onSelect,
   ...props
}: CalendarWithTimeProps) {
   const [timeValue, setTimeValue] = React.useState(() => toTimeString(selected));

   const handleTimeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const time = event.target.value;
      setTimeValue(time);
      if (selected && time) {
         onSelect(withTime(selected, time));
      }
   };

   const handleDaySelect = (date: Date | undefined) => {
      onSelect(date && timeValue ? withTime(date, timeValue) : date);
   };

   return (
      <DayPicker
         mode='single'
         selected={selected}
         onSelect={handleDaySelect}
         showOutsideDays={showOutsideDays}
         className={cn('p-3', className)}
         classNames={calendarClassNames(classNames)}
         components={{ ...calendarComponents, ...components }}
         footer={
            <Input
               type='time'
               aria-label='Time'
               className='mt-2'
               value={timeValue}
               onChange={handleTimeChange}
            />
         }
         {...props}
      />
   );
}

export { CalendarWithTime, type CalendarWithTimeProps };
