import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { Section } from './Section';
import type { CustomerDetails } from './types';

const headers = ['SL #', 'Connectivity Media', 'Service Name', 'BTS', 'IP', 'Subnet', 'Gateway'];

const orNA = (value: string | null) => value || 'N/A';

export function ServiceInformation({ services }: { services: CustomerDetails['services'] }) {
   return (
      <Section title='Service Information' bodyClassName='overflow-x-auto p-0'>
         <Table>
            <TableHeader>
               <TableRow>
                  {headers.map((header) => (
                     <TableHead key={header} className='whitespace-nowrap'>
                        {header}
                     </TableHead>
                  ))}
               </TableRow>
            </TableHeader>
            <TableBody>
               {services.length > 0 ? (
                  services.map((service, index) => (
                     <TableRow key={service.id}>
                        <TableCell className='text-muted-foreground tabular-nums'>{index + 1}</TableCell>
                        <TableCell>{orNA(service.mediaName)}</TableCell>
                        <TableCell className='font-medium text-foreground'>{service.serviceName}</TableCell>
                        <TableCell>{orNA(service.bts)}</TableCell>
                        <TableCell className='font-mono text-xs'>{orNA(service.ipAddress)}</TableCell>
                        <TableCell className='font-mono text-xs'>{orNA(service.subnetMask)}</TableCell>
                        <TableCell className='font-mono text-xs'>{orNA(service.gateway)}</TableCell>
                     </TableRow>
                  ))
               ) : (
                  <TableRow>
                     <TableCell colSpan={headers.length} className='h-20 text-center text-muted-foreground'>
                        No services for this customer.
                     </TableCell>
                  </TableRow>
               )}
            </TableBody>
         </Table>
      </Section>
   );
}
