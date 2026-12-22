import { SectionHeader } from '@/components/ticket/section';
import Conversation from './_components/Conversation';
import CreateNote from './_components/CreateNote';

export default function NotesSection() {
   return (
      <div className='flex flex-col'>
         <SectionHeader title='Notes' description='Conversation and internal notes on this ticket.' />
         <div className='flex flex-col gap-6 p-5'>
            <Conversation />
            <CreateNote />
         </div>
      </div>
   );
}
