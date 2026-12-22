import { getQueryClient, HydrateClient, trpc } from '@/trpc/server';
import MenuItems from './_components/MenuItems';
import ProfileInfo from './_components/ProfileInfo';

export default function ProfileLayout({ children }: LayoutProps<'/profile'>) {
   void getQueryClient().prefetchQuery(trpc.user.me.queryOptions());
   return (
      <HydrateClient>
         <div className='flex flex-col'>
            <ProfileInfo />
            <div className='flex items-stretch justify-start max-md:flex-col'>
               <MenuItems />
               <div className='mx-2 flex w-full flex-col overflow-x-auto bg-white max-md:mx-0 max-md:mt-2'>
                  {children}
               </div>
            </div>
         </div>
      </HydrateClient>
   );
}
