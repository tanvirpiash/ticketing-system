'use client';

import { useQuery } from '@tanstack/react-query';
import { UsersIcon } from 'lucide-react';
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
      <section className='mx-auto flex w-full max-w-lg flex-col items-center gap-5 rounded-xl border bg-card p-8 text-card-foreground'>
         <div className='flex flex-col items-center gap-2 text-center'>
            <div className='flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'>
               <UsersIcon className='size-5' />
            </div>
            <h2 className='mt-1 text-sm font-medium text-foreground'>Select a customer</h2>
            <p className='max-w-sm text-sm text-muted-foreground'>
               Search by client code, branch code, name or phone number to start a new ticket.
            </p>
         </div>
         <div className='flex w-full flex-col gap-2'>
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
         </div>
      </section>
   );
}
