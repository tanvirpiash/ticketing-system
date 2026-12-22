import { getQueryClient, HydrateClient, trpc } from '@/trpc/server';
import MenuItems from './_components/MenuItems';
import ProfileInfo from './_components/ProfileInfo';

export default async function ProfileLayout({ children }: LayoutProps<'/profile'>) {
   // Await so the data is in the dehydrated cache (client and server render the same thing).
   await getQueryClient().prefetchQuery(trpc.user.me.queryOptions());
   return (
      <HydrateClient>
         <div className='flex flex-col gap-4'>
            <ProfileInfo />
            <div className='flex items-start gap-4 max-md:flex-col max-md:items-stretch'>
               <MenuItems />
               <div className='flex min-w-0 flex-1 flex-col overflow-x-auto rounded-xl border bg-card text-card-foreground'>
                  {children}
               </div>
            </div>
         </div>
      </HydrateClient>
   );
}
