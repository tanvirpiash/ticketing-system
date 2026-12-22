import { redirect } from 'next/navigation';

export default function ResolvedTodayPage() {
   redirect('/resolved?range=today');
}
