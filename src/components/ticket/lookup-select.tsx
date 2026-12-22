'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export type LookupOption = { id: number | string; name: string };

const NONE = '__none__';

/** `{ id, name }[]` → Select `items` (string values). */
export function lookupItems(options: readonly LookupOption[] | undefined) {
   return (options ?? []).map((o) => ({ value: String(o.id), label: o.name }));
}

type LookupSelectProps = {
   options: readonly LookupOption[] | undefined;
   /** Selected id as string; '' = none. */
   value: string;
   onValueChange: (value: string) => void;
   placeholder?: string;
   disabled?: boolean;
   /** Adds a "None" entry that clears the selection. */
   clearable?: boolean;
   id?: string;
   className?: string;
};

/** Select for lookup tables (`trpc.<lookup>.options`) that shows labels, not ids. */
export function LookupSelect({
   options,
   value,
   onValueChange,
   placeholder = 'Select',
   disabled,
   clearable,
   id,
   className,
}: LookupSelectProps) {
   const items = lookupItems(options);
   // Keep a stale/inactive current value visible instead of the raw id.
   const known = value === '' || items.some((i) => i.value === value);
   return (
      <Select
         value={value}
         onValueChange={(v) => onValueChange(v === NONE ? '' : v)}
         items={known ? items : [...items, { value, label: options ? `#${value}` : '…' }]}
         disabled={disabled}
      >
         <SelectTrigger id={id} className={className}>
            <SelectValue placeholder={placeholder} />
         </SelectTrigger>
         <SelectContent>
            {clearable && value !== '' ? (
               <SelectItem value={NONE} className='text-muted-foreground'>
                  None
               </SelectItem>
            ) : null}
            {items.length === 0 ? (
               <p className='px-2 py-1.5 text-sm text-muted-foreground'>No options</p>
            ) : (
               items.map((i) => (
                  <SelectItem key={i.value} value={i.value}>
                     {i.label}
                  </SelectItem>
               ))
            )}
         </SelectContent>
      </Select>
   );
}
