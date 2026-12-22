import type { Metadata } from 'next';
import ProfileOverview from './_components/ProfileOverview';

export const metadata: Metadata = { title: 'Profile' };

export default function ProfilePage() {
   return <ProfileOverview />;
}
