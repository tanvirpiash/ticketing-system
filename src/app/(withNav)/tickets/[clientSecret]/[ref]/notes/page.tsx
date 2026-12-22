import Conversation from './_components/Conversation';
import CreateNote from './_components/CreateNote';

export default function NotesSection() {
   return (
      <div className='py-6 pl-6 pr-9 bg-white'>
         <Conversation />
         <CreateNote />
      </div>
   );
}
