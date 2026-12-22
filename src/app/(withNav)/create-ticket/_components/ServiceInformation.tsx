import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { Section } from './Section';
import type { CustomerDetails } from './types';

const headers = ['SL #', 'Connectivity Media', 'Service Name', 'BTS', 'IP', 'Subnet', 'Gateway'];

const orNA = (value: string | null) => value || 'N/A';

export function ServiceInformation({ services }: { services: CustomerDetails['services'] }) {
   return (
      <Section title='Service Information' bodyClassName='overflow-x-auto'>
         <Table className='border-collapse'>
            <TableHeader>
               <TableRow className='border border-[#fafafa] bg-[#fafafa] text-sm leading-[22px] font-medium'>
                  {headers.map((header, index) => (
                     <TableHead key={header} className='relative whitespace-nowrap text-black'>
                        {header}
                        {index < headers.length - 1 && (
                           <span className='absolute top-0 right-0 bottom-0 my-auto h-[60%] w-[2px] bg-border-color' />
                        )}
                     </TableHead>
                  ))}
               </TableRow>
            </TableHeader>
            <TableBody>
               {services.length > 0 ? (
                  services.map((service, index) => (
                     <TableRow key={service.id} className='text-[13px] leading-5 font-normal'>
                        <TableCell className='border border-border-color'>{index + 1}</TableCell>
                        <TableCell className='border border-border-color'>
                           {orNA(service.mediaName)}
                        </TableCell>
                        <TableCell className='border border-border-color'>{service.serviceName}</TableCell>
                        <TableCell className='border border-border-color'>{orNA(service.bts)}</TableCell>
                        <TableCell className='border border-border-color'>
                           {orNA(service.ipAddress)}
                        </TableCell>
                        <TableCell className='border border-border-color'>
                           {orNA(service.subnetMask)}
                        </TableCell>
                        <TableCell className='border border-border-color'>{orNA(service.gateway)}</TableCell>
                     </TableRow>
                  ))
               ) : (
                  <TableRow>
                     <TableCell colSpan={headers.length} className='text-center text-slate-500'>
                        No services for this customer.
                     </TableCell>
                  </TableRow>
               )}
            </TableBody>
         </Table>
      </Section>
   );
}
