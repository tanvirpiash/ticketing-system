'use client';
import { useEffect, useState } from 'react';
import { waitingTime } from '@/lib/format';

type DateLike = Date | string | number | null | undefined;

/**
 * Live "waiting time" (created → closed, or now). Re-renders every 30s while open.
 * The server and client clocks differ, so hydration warnings on the text are suppressed.
 */
export function WaitingTime({ createdAt, closedAt }: { createdAt: DateLike; closedAt?: DateLike }) {
   const [, setTick] = useState(0);
   useEffect(() => {
      if (closedAt) return;
      const id = setInterval(() => setTick((t) => t + 1), 30_000);
      return () => clearInterval(id);
   }, [closedAt]);
   return <span suppressHydrationWarning>{waitingTime(createdAt, closedAt)}</span>;
}
