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
            <div className='flex items-stretch justify-start max-md:flex-col'>
               <MenuItems />
               <div className='ml-4 flex min-w-0 flex-1 flex-col overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm max-md:ml-0 max-md:mt-2'>
                  {children}
               </div>
            </div>
         </div>
      </HydrateClient>
   );
}
