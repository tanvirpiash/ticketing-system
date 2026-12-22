export function StatCard({ title, value }: { title: string; value: React.ReactNode }) {
   return (
      <div className='@container flex w-full flex-col items-center justify-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
         <h2 className='text-sm font-medium text-slate-500'>{title}</h2>
         <p className='flex items-center gap-1 text-3xl font-semibold tracking-tight text-slate-900'>
            {value}
         </p>
      </div>
   );
}

/** Splits "1.5 days" into a big number + small unit, like the original cards. */
export function DurationValue({ text }: { text: string }) {
   const [num, ...unit] = text.split(' ');
   return (
      <>
         {num}
         {unit.length > 0 && <span className='text-sm text-slate-500'>{unit.join(' ')}</span>}
      </>
   );
}
