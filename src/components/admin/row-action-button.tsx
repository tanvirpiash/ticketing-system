'use client';

import type * as React from 'react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type RowActionButtonProps = {
   /** Accessible name and tooltip text. */
   label: string;
   onClick: () => void;
   /** `danger` tints the icon red on hover (delete / ban). */
   tone?: 'default' | 'danger';
   children: React.ReactNode;
};

/** Small ghost icon button used in table action columns, with a tooltip. */
export function RowActionButton({ label, onClick, tone = 'default', children }: RowActionButtonProps) {
   return (
      <Tooltip>
         <TooltipTrigger
            render={
               <Button
                  variant='ghost'
                  size='icon'
                  aria-label={label}
                  onClick={onClick}
                  className={cn(
                     'size-8 text-muted-foreground [&_svg]:size-4',
                     tone === 'danger'
                        ? 'hover:bg-destructive/10 hover:text-destructive'
                        : 'hover:bg-muted hover:text-foreground',
                  )}
               />
            }
         >
            {children}
         </TooltipTrigger>
         <TooltipContent className='px-2 py-1 text-xs'>{label}</TooltipContent>
      </Tooltip>
   );
}
