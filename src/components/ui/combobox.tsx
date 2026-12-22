'use client';

/*
 * Searchable single select built on Base UI Combobox. Replaces react-select / cmdk usage.
 *
 * Client-side filtering (static list):
 *   <Combobox items={options} value={v} onValueChange={setV} placeholder='Select team' />
 *
 * Server-side search: pass `onInputValueChange` (debounce it yourself, e.g. feed a
 * query key). Client filtering is then turned off and `items` is rendered as given.
 * Keep the currently selected option in `items` (or it is remembered after a pick in this
 * component); otherwise the input falls back to showing the raw value.
 *
 * Works inside <FormControl>: `id`, `aria-invalid`, `aria-describedby` and `onBlur` are
 * forwarded to the input.
 */

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, Loader2Icon, XIcon } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

type ComboboxOption = { value: string; label: string };

type ComboboxProps = {
   /** Options to show. With `onInputValueChange` these are the server results. */
   items: readonly ComboboxOption[];
   /** Selected option value (controlled). `null`/'' = nothing selected. */
   value?: string | null | undefined;
   /** Initial value (uncontrolled). */
   defaultValue?: string | null | undefined;
   /** Called with the selected option's value, or `null` when cleared. */
   onValueChange?: ((value: string | null) => void) | undefined;
   /**
    * Called when the user types. Providing it switches to server-side search (no client
    * filtering). Not called for the label autofill that happens after picking an item.
    */
   onInputValueChange?: ((query: string) => void) | undefined;
   placeholder?: string | undefined;
   /** Shown when there are no items to display. @default 'No results found.' */
   emptyText?: React.ReactNode;
   disabled?: boolean | undefined;
   /** Shows a spinner + `loadingText` in the popup (e.g. while a search is in flight). */
   loading?: boolean | undefined;
   loadingText?: React.ReactNode;
   /** Show the clear (X) button when a value is selected. @default true */
   clearable?: boolean | undefined;
   /** Name for native form submission (submits the option value). */
   name?: string | undefined;
   required?: boolean | undefined;
   readOnly?: boolean | undefined;
   id?: string | undefined;
   className?: string | undefined;
   /** Class name for the popup. */
   contentClassName?: string | undefined;
   inputRef?: React.Ref<HTMLInputElement> | undefined;
   onBlur?: React.FocusEventHandler<HTMLInputElement> | undefined;
   'aria-invalid'?: boolean | 'true' | 'false' | undefined;
   'aria-describedby'?: string | undefined;
   'aria-label'?: string | undefined;
};

const isSameOption = (item: ComboboxOption, value: ComboboxOption) => item.value === value.value;
const optionLabel = (item: ComboboxOption) => item.label;
const optionValue = (item: ComboboxOption) => item.value;

function Combobox({
   items,
   value,
   defaultValue,
   onValueChange,
   onInputValueChange,
   placeholder,
   emptyText = 'No results found.',
   disabled,
   loading,
   loadingText = 'Searching…',
   clearable = true,
   name,
   required,
   readOnly,
   id,
   className,
   contentClassName,
   inputRef,
   onBlur,
   'aria-invalid': ariaInvalid,
   'aria-describedby': ariaDescribedBy,
   'aria-label': ariaLabel,
}: ComboboxProps) {
   const [internalValue, setInternalValue] = React.useState<string | null>(defaultValue || null);
   const currentValue = value !== undefined ? value || null : internalValue;

   // Remember the last picked option so its label survives server results changing.
   const [picked, setPicked] = React.useState<ComboboxOption | null>(null);

   const selectedOption = React.useMemo<ComboboxOption | null>(() => {
      if (currentValue === null) return null;
      return (
         items.find((item) => item.value === currentValue) ??
         (picked?.value === currentValue ? picked : null) ?? { value: currentValue, label: currentValue }
      );
   }, [currentValue, items, picked]);

   const allItems = React.useMemo<ComboboxOption[]>(() => {
      if (!selectedOption || items.some((item) => item.value === selectedOption.value)) {
         return [...items];
      }
      return [...items, selectedOption];
   }, [items, selectedOption]);

   const serverSearch = onInputValueChange !== undefined;

   return (
      <ComboboxPrimitive.Root<ComboboxOption>
         items={allItems}
         value={selectedOption}
         onValueChange={(next) => {
            setPicked(next);
            if (value === undefined) setInternalValue(next?.value ?? null);
            onValueChange?.(next?.value ?? null);
         }}
         onInputValueChange={(query, details) => {
            if (details.reason === 'item-press') return;
            onInputValueChange?.(query);
         }}
         isItemEqualToValue={isSameOption}
         itemToStringLabel={optionLabel}
         itemToStringValue={optionValue}
         {...(serverSearch ? { filter: null } : {})}
         disabled={disabled}
         readOnly={readOnly}
         required={required}
         name={name}
         inputRef={inputRef}
      >
         <ComboboxPrimitive.InputGroup data-slot='combobox' className={cn('relative w-full', className)}>
            <ComboboxPrimitive.Input
               id={id}
               placeholder={placeholder}
               aria-invalid={ariaInvalid}
               aria-describedby={ariaDescribedBy}
               aria-label={ariaLabel}
               onBlur={onBlur}
               className={cn(
                  'flex h-10 w-full rounded-md border border-slate-200 bg-[#fbfcfd] py-2 pr-16 pl-3 text-sm ring-offset-white placeholder:text-xs placeholder:font-normal placeholder:text-slate-500 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500 aria-[invalid=true]:ring-offset-2',
               )}
            />
            <div className='absolute inset-y-0 right-1 flex items-center text-slate-500'>
               {clearable && (
                  <ComboboxPrimitive.Clear
                     aria-label='Clear selection'
                     className='flex h-8 w-6 items-center justify-center rounded-xs hover:text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950'
                  >
                     <XIcon className='h-4 w-4' />
                  </ComboboxPrimitive.Clear>
               )}
               <ComboboxPrimitive.Trigger
                  aria-label='Open options'
                  className='flex h-8 w-6 items-center justify-center rounded-xs hover:text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 data-disabled:pointer-events-none'
               >
                  <ChevronDownIcon className='h-4 w-4 opacity-60' />
               </ComboboxPrimitive.Trigger>
            </div>
         </ComboboxPrimitive.InputGroup>

         <ComboboxPrimitive.Portal>
            <ComboboxPrimitive.Positioner className='z-50 outline-hidden' sideOffset={4}>
               <ComboboxPrimitive.Popup
                  data-slot='combobox-content'
                  aria-busy={loading || undefined}
                  className={cn(
                     'w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-md border border-slate-200 bg-white text-slate-950 shadow-md transition-[scale,opacity] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50',
                     contentClassName,
                  )}
               >
                  <ComboboxPrimitive.Status>
                     {loading ? (
                        <div className='flex items-center gap-2 px-3 py-2 text-xs text-slate-500'>
                           <Loader2Icon className='h-3.5 w-3.5 animate-spin' aria-hidden />
                           {loadingText}
                        </div>
                     ) : null}
                  </ComboboxPrimitive.Status>
                  <ComboboxPrimitive.Empty>
                     {loading ? null : (
                        <div className='px-3 py-4 text-center text-xs text-slate-500'>{emptyText}</div>
                     )}
                  </ComboboxPrimitive.Empty>
                  <ComboboxPrimitive.List className='max-h-[min(18rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-0 data-empty:p-0'>
                     {(item: ComboboxOption) => (
                        <ComboboxPrimitive.Item
                           key={item.value}
                           value={item}
                           className='relative flex w-full cursor-default items-center rounded-xs py-1.5 pr-2 pl-8 text-xs leading-6 outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-slate-100 data-highlighted:text-slate-900 dark:data-highlighted:bg-slate-800 dark:data-highlighted:text-slate-50'
                        >
                           <span className='absolute left-2 flex h-3.5 w-3.5 items-center justify-center'>
                              <ComboboxPrimitive.ItemIndicator>
                                 <CheckIcon className='h-4 w-4' />
                              </ComboboxPrimitive.ItemIndicator>
                           </span>
                           {item.label}
                        </ComboboxPrimitive.Item>
                     )}
                  </ComboboxPrimitive.List>
               </ComboboxPrimitive.Popup>
            </ComboboxPrimitive.Positioner>
         </ComboboxPrimitive.Portal>
      </ComboboxPrimitive.Root>
   );
}

export { Combobox, type ComboboxOption, type ComboboxProps };
