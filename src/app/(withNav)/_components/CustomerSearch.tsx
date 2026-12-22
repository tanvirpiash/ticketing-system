'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Combobox } from '@/components/ui/combobox';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

export type CustomerResult = RouterOutputs['customer']['search'][number];

function useDebounced<T>(value: T, delay: number) {
   const [debounced, setDebounced] = useState(value);
   useEffect(() => {
      const t = setTimeout(() => setDebounced(value), delay);
      return () => clearTimeout(t);
   }, [value, delay]);
   return debounced;
}

const customerLabel = (c: CustomerResult) =>
   [c.name, `${c.clientCode}/${c.branchCode}`, c.phone].filter(Boolean).join(' · ');

/** Server-side customer autocomplete (name, client/branch code, phone). */
export function CustomerSearch({
   onSelect,
   placeholder = 'Enter name, client code, phone, etc.',
   ariaLabel = 'Search customer',
}: {
   onSelect: (customer: CustomerResult) => void;
   placeholder?: string;
   ariaLabel?: string;
}) {
   const trpc = useTRPC();
   const [query, setQuery] = useState('');
   const q = useDebounced(query.trim(), 300);
   const [value, setValue] = useState<string | null>(null);

   const { data, isFetching } = useQuery({
      ...trpc.customer.search.queryOptions({ q }),
      enabled: q.length > 0,
      placeholderData: keepPreviousData,
   });

   const customers = useMemo(() => (q ? (data ?? []) : []), [q, data]);
   const items = useMemo(
      () => customers.map((c) => ({ value: String(c.id), label: customerLabel(c) })),
      [customers],
   );

   return (
      <Combobox
         items={items}
         value={value}
         onValueChange={(v) => {
            setValue(v);
            const picked = customers.find((c) => String(c.id) === v);
            if (picked) onSelect(picked);
         }}
         onInputValueChange={setQuery}
         placeholder={placeholder}
         aria-label={ariaLabel}
         loading={isFetching}
         emptyText={q ? 'No customers found.' : 'Start typing to search customers.'}
      />
   );
}
