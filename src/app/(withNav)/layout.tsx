import { AppShell } from '@/components/layout/AppShell';
import { requireSession } from '@/lib/session';

export default async function WithNavLayout({ children }: LayoutProps<'/'>) {
   const { user } = await requireSession();
   return (
      <AppShell user={{ name: user.name, email: user.email, role: user.role ?? 'user' }}>{children}</AppShell>
   );
}
