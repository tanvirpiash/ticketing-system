'use client';

import { useQuery } from '@tanstack/react-query';
import * as React from 'react';

import { Combobox } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';
import { useTRPC } from '@/trpc/react';

type CustomerPickerProps = {
   onPick: (customer: { clientCode: string; branchCode: string }) => void;
};

/** Search a customer (debounced server search) to create the ticket for. */
export function CustomerPicker({ onPick }: CustomerPickerProps) {
   const trpc = useTRPC();
   const inputId = React.useId();
   const [query, setQuery] = React.useState('');
   const [debounced, setDebounced] = React.useState('');

   React.useEffect(() => {
      const timeout = setTimeout(() => setDebounced(query.trim()), 300);
      return () => clearTimeout(timeout);
   }, [query]);

   const search = useQuery(trpc.customer.search.queryOptions({ q: debounced, limit: 20 }));
   const items = React.useMemo(
      () =>
         (search.data ?? []).map((c) => ({
            value: String(c.id),
            label: `${c.name} (${c.clientCode}:${c.branchCode})`,
         })),
      [search.data],
   );

   return (
      <section className='mx-auto flex w-full max-w-xl flex-col gap-3 border border-slate-200 bg-white p-8'>
         <h2 className='text-base font-semibold'>Select a customer</h2>
         <p className='text-sm text-slate-500'>
            Search by client code, branch code, name or phone number to start a new ticket.
         </p>
         <Label htmlFor={inputId}>Customer</Label>
         <Combobox
            id={inputId}
            items={items}
            value={null}
            placeholder='Search customer...'
            loading={search.isFetching}
            emptyText={debounced ? 'No customer found.' : 'Type to search customers.'}
            onInputValueChange={setQuery}
            onValueChange={(value) => {
               const picked = search.data?.find((c) => String(c.id) === value);
               if (picked) onPick({ clientCode: picked.clientCode, branchCode: picked.branchCode });
            }}
         />
      </section>
   );
}
