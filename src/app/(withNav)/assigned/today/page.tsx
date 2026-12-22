import { redirect } from 'next/navigation';

export default function AssignedTodayPage() {
   redirect('/assigned?range=today');
}
