import { redirect } from 'next/navigation';

export default function AdminIndexPage() {
   redirect('/configure/admin/complaint-source');
}
