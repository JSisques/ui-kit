import type { ComponentProps } from 'react';
import { cn } from '../cn.js';

/**
 * The place of content that is loading, sized with `className`.
 * A screen reader ignores it, so its container has to tell that it is loading.
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  // A tint of the text color is seen over the page and over a card, and `accent` is not over a card.
  return <div className={cn('animate-pulse rounded-md bg-foreground/10 motion-reduce:animate-none', className)} {...props} aria-hidden="true" />;
}
