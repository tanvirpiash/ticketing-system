'use client';

import { useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useCallback } from 'react';
import type { RouterOutputs } from '@/server/api/root';
import { useTRPC } from '@/trpc/react';

export type TicketDetail = RouterOutputs['ticket']['byRef'];
export type Me = RouterOutputs['user']['me'];

/** Route params of `/tickets/[clientSecret]/[ref]/**`, with `ref` decoded to the ticket's refNo. */
export function useTicketRefNo() {
   const params = useParams<{ clientSecret: string; ref: string }>();
   return decodeURIComponent(params.ref);
}

/**
 * The ticket of the current route. The `[ref]` layout seeds the query cache on the server,
 * so this never suspends on first render; mutations invalidate it to refresh.
 */
export function useTicket(): TicketDetail {
   const trpc = useTRPC();
   const refNo = useTicketRefNo();
   const { data } = useSuspenseQuery(trpc.ticket.byRef.queryOptions({ refNo }));
   return data;
}

/** Signed-in user (id, role, team) — `undefined` while loading. */
export function useMe(): Me | undefined {
   const trpc = useTRPC();
   return useQuery(trpc.user.me.queryOptions()).data;
}

type ExtraKey = 'task' | 'attachment' | 'customer';

/**
 * Invalidates everything a ticket mutation can affect: the ticket itself (+ lists/queue),
 * its activity timeline and the dashboard counters, plus optional extra routers.
 */
export function useInvalidateTicket() {
   const trpc = useTRPC();
   const qc = useQueryClient();
   return useCallback(
      async (...extra: ExtraKey[]) => {
         const keys = [trpc.ticket.pathKey(), trpc.activity.pathKey(), trpc.dashboard.pathKey()];
         if (extra.includes('task')) keys.push(trpc.task.pathKey());
         if (extra.includes('attachment')) keys.push(trpc.attachment.pathKey());
         if (extra.includes('customer')) keys.push(trpc.customer.pathKey());
         await Promise.all(keys.map((queryKey) => qc.invalidateQueries({ queryKey })));
      },
      [trpc, qc],
   );
}
