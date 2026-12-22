'use client';

import { useEffect, useState } from 'react';
import { useUrlState } from '@/hooks/use-url-state';

/**
 * Dialog open state that also opens when the URL has `?isModalOpen=true`
 * (e.g. "Assign more" in the sidebar, or create-ticket redirecting to the Files tab).
 * The param is removed from the URL once consumed, so a refresh doesn't reopen the dialog.
 */
export function useModalParam() {
   const [searchParams, setParams] = useUrlState();
   const param = searchParams.get('isModalOpen') === 'true';
   const [open, setOpen] = useState(false);

   // Adjust state during render (React-recommended over an effect for derived state).
   if (param && !open) setOpen(true);

   useEffect(() => {
      if (param) setParams({ isModalOpen: null });
   }, [param, setParams]);

   return [open, setOpen] as const;
}
