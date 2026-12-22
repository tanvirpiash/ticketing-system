'use client';

import { parseAsBoolean, useQueryState } from 'nuqs';
import { useEffect, useState } from 'react';

/**
 * Dialog open state that also opens when the URL has `?isModalOpen=true`
 * (e.g. "Assign more" in the sidebar, or create-ticket redirecting to the Files tab).
 * The param is removed from the URL once consumed, so a refresh doesn't reopen the dialog.
 */
export function useModalParam() {
   const [param, setParam] = useQueryState('isModalOpen', parseAsBoolean);
   const [open, setOpen] = useState(false);

   // Adjust state during render (React-recommended over an effect for derived state).
   if (param && !open) setOpen(true);

   useEffect(() => {
      if (param) void setParam(null);
   }, [param, setParam]);

   return [open, setOpen] as const;
}
