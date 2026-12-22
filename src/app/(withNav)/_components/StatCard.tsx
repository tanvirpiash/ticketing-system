export function StatCard({ title, value }: { title: string; value: React.ReactNode }) {
   return (
      <div className='@container flex w-[286px] flex-col items-center justify-center gap-6 bg-white p-4'>
         <h2 className='text-sm font-semibold text-[#878A99]'>{title}</h2>
         <p className='flex items-center gap-1 text-4xl text-[#1D489D]'>{value}</p>
      </div>
   );
}

/** Splits "1.5 days" into a big number + small unit, like the original cards. */
export function DurationValue({ text }: { text: string }) {
   const [num, ...unit] = text.split(' ');
   return (
      <>
         {num}
         {unit.length > 0 && <span className='text-sm text-[#878A99]'>{unit.join(' ')}</span>}
      </>
   );
}
