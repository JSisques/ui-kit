import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Skeleton } from '../index.js';

afterEach(cleanup);

const renderSkeleton = (className?: string) => render(<Skeleton className={className} />).container.firstElementChild!;

describe('Skeleton', () => {
  it('should be ignored by a screen reader', () => {
    expect(renderSkeleton().getAttribute('aria-hidden')).toBe('true');
  });

  it('should pulse only for who has not asked for reduced motion', () => {
    const { classList } = renderSkeleton();

    expect(classList.contains('animate-pulse')).toBe(true);
    expect(classList.contains('motion-reduce:animate-none')).toBe(true);
  });

  it('should take a color that is seen over the page and over a card', () => {
    expect(renderSkeleton().classList.contains('bg-foreground/15')).toBe(true);
  });

  it('should take its size from className, which wins over its own classes', () => {
    const { classList } = renderSkeleton('h-4 w-32 rounded-full');

    for (const name of ['h-4', 'w-32', 'rounded-full']) expect(classList.contains(name), name).toBe(true);
    expect(classList.contains('rounded-md')).toBe(false);
  });
});
