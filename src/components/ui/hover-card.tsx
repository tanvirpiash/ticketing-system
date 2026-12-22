'use client';

/*
 * Hover card built on Base UI PreviewCard. Open/close delays are props of the trigger
 * (`delay` default 600ms, `closeDelay` default 300ms). The trigger renders an `<a>`;
 * compose with `render` to use another element.
 */

import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';

import { cn, type WithStringClassName } from '@/lib/utils';

const HoverCard = PreviewCardPrimitive.Root;

const HoverCardTrigger = PreviewCardPrimitive.Trigger;

type HoverCardContentProps = WithStringClassName<PreviewCardPrimitive.Popup.Props> &
   Pick<PreviewCardPrimitive.Positioner.Props, 'side' | 'sideOffset' | 'align' | 'alignOffset'>;

function HoverCardContent({
   className,
   side = 'bottom',
   sideOffset = 4,
   align = 'center',
   alignOffset = 0,
   ...props
}: HoverCardContentProps) {
   return (
      <PreviewCardPrimitive.Portal>
         <PreviewCardPrimitive.Positioner
            className='z-50'
            side={side}
            sideOffset={sideOffset}
            align={align}
            alignOffset={alignOffset}
         >
            <PreviewCardPrimitive.Popup
               data-slot='hover-card-content'
               className={cn(
                  'z-50 w-64 origin-(--transform-origin) rounded-md border border-slate-200 bg-white p-4 text-slate-950 shadow-md outline-hidden transition-[scale,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50',
                  className,
               )}
               {...props}
            />
         </PreviewCardPrimitive.Positioner>
      </PreviewCardPrimitive.Portal>
   );
}

export { HoverCard, HoverCardContent, HoverCardTrigger };
