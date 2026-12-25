import { cx } from 'class-variance-authority';
import { twMerge } from 'tailwind-merge';

/** Joins classes. When two of them set the same property, the last one wins. */
export function cn(...classes: Parameters<typeof cx>): string {
  return twMerge(cx(...classes));
}
