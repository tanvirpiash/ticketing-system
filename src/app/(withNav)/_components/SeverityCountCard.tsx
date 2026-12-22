import Link from 'next/link';
import type { SeverityCounts } from './types';

const SEVERITIES = [
   { key: 'critical', label: 'Critical', className: 'bg-red-50 text-red-700 ring-red-200' },
   { key: 'moderate', label: 'Moderate', className: 'bg-amber-50 text-amber-700 ring-amber-200' },
   { key: 'mild', label: 'Mild', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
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
         {counts?.total ?? 0} <span className='text-sm text-slate-500'>Tickets</span>
      </>
   );
   return (
      <div className='@container w-full rounded-xl border border-slate-200 bg-white shadow-sm p-4'>
         <div className='flex flex-col justify-center gap-2'>
            <h2 className='text-center text-sm font-medium text-slate-500'>{title}</h2>
            {counts ? (
               <div className='flex justify-center'>
                  <div className='p-3'>
                     {href ? (
                        <Link
                           href={href}
                           className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-blue-600'
                        >
                           {total}
                        </Link>
                     ) : (
                        <p className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900 transition-colors hover:text-blue-600'>
                           {total}
                        </p>
                     )}
                  </div>
               </div>
            ) : (
               <p className='px-2 py-6 text-center text-xs text-slate-500'>{emptyNote}</p>
            )}
         </div>
         {counts && (
            <div className='flex justify-around pt-2'>
               {SEVERITIES.map((s) => (
                  <div key={s.key} className='flex flex-col items-center gap-1'>
                     <p className='text-xs text-slate-500'>{s.label}</p>
                     {href ? (
                        <Link
                           href={withSeverity(href, s.key)}
                           className={`min-w-7 rounded-md px-1.5 py-0.5 text-center text-xs font-semibold ring-1 ring-inset ${s.className}`}
                        >
                           {counts[s.key]}
                        </Link>
                     ) : (
                        <div
                           className={`min-w-7 rounded-md px-1.5 py-0.5 text-center text-xs font-semibold ring-1 ring-inset ${s.className}`}
                        >
                           {counts[s.key]}
                        </div>
                     )}
                  </div>
               ))}
            </div>
         )}
      </div>
   );
}
