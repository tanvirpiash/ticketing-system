'use client';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
   createTRPCClient,
   httpBatchStreamLink,
   httpLink,
   isNonJsonSerializable,
   loggerLink,
   splitLink,
} from '@trpc/client';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import { useState } from 'react';
import superjson from 'superjson';
import type { AppRouter } from '@/server/api/root';
import { makeQueryClient } from './query-client';

export const { TRPCProvider, useTRPC, useTRPCClient } = createTRPCContext<AppRouter>();

let browserQueryClient: QueryClient | undefined;
function getQueryClient() {
   if (typeof window === 'undefined') return makeQueryClient();
   browserQueryClient ??= makeQueryClient();
   return browserQueryClient;
}

const url = '/api/trpc';

export function TRPCReactProvider({ children }: { children: React.ReactNode }) {
   const queryClient = getQueryClient();
   const [trpcClient] = useState(() =>
      createTRPCClient<AppRouter>({
         links: [
            loggerLink({
               enabled: (op) =>
                  process.env.NODE_ENV === 'development' ||
                  (op.direction === 'down' && op.result instanceof Error),
            }),
            splitLink({
               // FormData / File / Blob inputs (attachment upload) can't be batched or superjson'd
               condition: (op) => isNonJsonSerializable(op.input),
               true: httpLink({
                  url,
                  transformer: { serialize: (data) => data, deserialize: superjson.deserialize },
               }),
               false: httpBatchStreamLink({ url, transformer: superjson }),
            }),
         ],
      }),
   );

   return (
      <QueryClientProvider client={queryClient}>
         <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
            {children}
         </TRPCProvider>
      </QueryClientProvider>
   );
}
