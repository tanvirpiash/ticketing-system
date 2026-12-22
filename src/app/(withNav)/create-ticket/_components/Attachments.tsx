import { PaperclipIcon } from 'lucide-react';

import { Section } from './Section';

/** Files are uploaded on the ticket's files page once the ticket exists. */
export function Attachments() {
   return (
      <Section title='Attachments'>
         <p className='flex items-center gap-2 text-sm text-muted-foreground'>
            <PaperclipIcon className='size-4 shrink-0' />
            You can attach files after the ticket is created.
         </p>
      </Section>
   );
}
