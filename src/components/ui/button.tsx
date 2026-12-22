import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn, type WithStringClassName } from '@/lib/utils';

const buttonVariants = cva(
   'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500 aria-[invalid=true]:ring-offset-2 [&_svg]:shrink-0',
   {
      variants: {
         variant: {
            default:
               'bg-slate-900 text-slate-50 hover:bg-slate-900/90 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-50/90',
            destructive:
               'bg-red-500 text-slate-50 hover:bg-red-500/90 dark:bg-red-900 dark:text-slate-50 dark:hover:bg-red-900/90',
            outline:
               'border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 dark:hover:text-slate-50',
            secondary:
               'bg-slate-100 text-slate-900 hover:bg-slate-100/80 dark:bg-slate-800 dark:text-slate-50 dark:hover:bg-slate-800/80',
            ghost: 'hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50',
            link: 'text-slate-900 underline-offset-4 hover:underline dark:text-slate-50',
         },
         size: {
            default: 'h-10 px-4 py-2',
            sm: 'h-9 rounded-md px-3',
            lg: 'h-11 rounded-md px-8',
            icon: 'h-10 w-10',
         },
      },
      defaultVariants: {
         variant: 'default',
         size: 'default',
      },
   },
);

type ButtonProps = WithStringClassName<ButtonPrimitive.Props> & VariantProps<typeof buttonVariants>;

/**
 * Base UI `Button`. Renders a `<button type="button">` by default; pass `type="submit"`
 * for form submission. To render another element (e.g. a link) use
 * `render={<a href="..." />}` together with `nativeButton={false}`.
 */
function Button({ className, variant, size, ...props }: ButtonProps) {
   return (
      <ButtonPrimitive
         data-slot='button'
         className={cn(buttonVariants({ variant, size }), className)}
         {...props}
      />
   );
}

export { Button, buttonVariants, type ButtonProps };
