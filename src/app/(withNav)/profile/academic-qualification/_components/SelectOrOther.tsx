'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const OTHER = '__other__';

type Option = { value: string; label: string };

type Props = {
   id?: string;
   value: string;
   onChange: (value: string) => void;
   onBlur?: () => void;
   options: readonly Option[];
   placeholder: string;
   otherPlaceholder: string;
   'aria-invalid'?: boolean;
   'aria-describedby'?: string;
};

/** Select from known options, or pick "Other" and type a free-text value. */
export function SelectOrOther({
   id,
   value,
   onChange,
   onBlur,
   options,
   placeholder,
   otherPlaceholder,
   'aria-invalid': ariaInvalid,
   'aria-describedby': ariaDescribedBy,
}: Props) {
   const known = options.some((o) => o.value === value);
   const [otherMode, setOtherMode] = useState(value !== '' && !known);
   const items = [...options, { value: OTHER, label: 'Other' }];

   return (
      <div className='flex flex-col gap-2'>
         <Select
            items={items}
            value={otherMode ? OTHER : value}
            onValueChange={(next) => {
               if (next === OTHER) {
                  setOtherMode(true);
                  onChange('');
               } else {
                  setOtherMode(false);
                  onChange(next);
               }
            }}
         >
            <SelectTrigger
               id={otherMode ? undefined : id}
               aria-invalid={ariaInvalid}
               aria-describedby={ariaDescribedBy}
               onBlur={onBlur}
            >
               <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
               {items.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                     {o.label}
                  </SelectItem>
               ))}
            </SelectContent>
         </Select>
         {otherMode && (
            <Input
               id={id}
               value={value}
               onChange={(e) => onChange(e.target.value)}
               onBlur={onBlur}
               placeholder={otherPlaceholder}
               aria-invalid={ariaInvalid}
               aria-describedby={ariaDescribedBy}
            />
         )}
      </div>
   );
}
