'use client';

import * as React from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type DebouncedInputProps = Omit<React.ComponentProps<typeof Input>, 'value' | 'onChange'> & {
   value: string | number;
   /** Called `debounce` ms after the user stops typing. */
   onChange: (value: string | number) => void;
   /** @default 500 */
   debounce?: number;
};

export function DebouncedInput({
   value: initialValue,
   onChange,
   debounce = 500,
   className,
   ...props
}: DebouncedInputProps) {
   const [value, setValue] = React.useState<string | number>(initialValue);
   // Reset local state when the controlled value changes from outside (no effect needed).
   const [prevInitial, setPrevInitial] = React.useState(initialValue);
   if (prevInitial !== initialValue) {
      setPrevInitial(initialValue);
      setValue(initialValue);
   }
   const onChangeRef = React.useRef(onChange);

   React.useEffect(() => {
      onChangeRef.current = onChange;
   }, [onChange]);

   React.useEffect(() => {
      if (value === initialValue) return;
      const timeout = setTimeout(() => onChangeRef.current(value), debounce);
      return () => clearTimeout(timeout);
   }, [value, initialValue, debounce]);

   return (
      <Input
         placeholder='Search...'
         value={value}
         onChange={(event) => setValue(event.target.value)}
         className={cn('max-w-sm', className)}
         {...props}
      />
   );
}

export default DebouncedInput;
