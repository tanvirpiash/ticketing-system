import Link from 'next/link';
import type { SeverityCounts } from './types';

const SEVERITIES = [
   { key: 'critical', label: 'Critical', className: 'bg-[#B83537]' },
   { key: 'moderate', label: 'Moderate', className: 'bg-[#FF6F07]' },
   { key: 'mild', label: 'Mild', className: 'bg-black' },
] as const;

type Props = {
   title: string;
   counts: SeverityCounts | null;
   /** Base URL for links; per-severity numbers append `severity=…`. Omit for plain numbers. */
   href?: string;
   /** Shown instead of the numbers when `counts` is null. */
   emptyNote?: string;
};

function withSeverity(href: string, severity: string) {
   return `${href}${href.includes('?') ? '&' : '?'}severity=${severity}`;
}

export function SeverityCountCard({ title, counts, href, emptyNote }: Props) {
   const total = (
      <>
         {counts?.total ?? 0} <span className='text-sm text-[#878A99]'>Tickets</span>
      </>
   );
   return (
      <div className='@container w-[286px] bg-white p-4'>
         <div className='flex flex-col justify-center gap-2'>
            <h2 className='text-center text-sm font-semibold text-[#878A99]'>{title}</h2>
            {counts ? (
               <div className='flex justify-center'>
                  <div className='p-3'>
                     {href ? (
                        <Link href={href} className='flex items-center gap-1 text-4xl text-[#000AFF]'>
                           {total}
                        </Link>
                     ) : (
                        <p className='flex items-center gap-1 text-4xl text-[#000AFF]'>{total}</p>
                     )}
                  </div>
               </div>
            ) : (
               <p className='px-2 py-6 text-center text-xs text-[#878A99]'>{emptyNote}</p>
            )}
         </div>
         {counts && (
            <div className='flex justify-around pt-2'>
               {SEVERITIES.map((s) => (
                  <div key={s.key} className='flex flex-col items-center gap-1'>
                     <p className='text-xs'>{s.label}</p>
                     {href ? (
                        <Link
                           href={withSeverity(href, s.key)}
                           className={`rounded p-1 text-xs text-white ${s.className}`}
                        >
                           {counts[s.key]}
                        </Link>
                     ) : (
                        <div className={`rounded p-1 text-xs text-white ${s.className}`}>{counts[s.key]}</div>
                     )}
                  </div>
               ))}
            </div>
         )}
      </div>
   );
}
