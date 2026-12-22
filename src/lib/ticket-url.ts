/**
 * Ticket routes use a "client secret" segment of the form `{clientCode}:{branchCode}`:
 *   /tickets/{clientCode}:{branchCode}            → customer's tickets
 *   /tickets/{clientCode}:{branchCode}/{refNo}    → ticket details (+ /customer /notes /task /files)
 */
export function clientSecret(clientCode: string, branchCode: string) {
   return encodeURIComponent(`${clientCode}:${branchCode}`);
}

export function parseClientSecret(secret: string): { clientCode: string; branchCode: string } {
   const [clientCode = '', branchCode = ''] = decodeURIComponent(secret).split(':');
   return { clientCode, branchCode };
}

export function customerUrl(c: { clientCode: string; branchCode: string }) {
   return `/tickets/${clientSecret(c.clientCode, c.branchCode)}`;
}

export function ticketUrl(
   t: { clientCode: string; branchCode: string; refNo: string },
   tab?: 'customer' | 'notes' | 'task' | 'files',
) {
   return `${customerUrl(t)}/${encodeURIComponent(t.refNo)}${tab ? `/${tab}` : ''}`;
}
