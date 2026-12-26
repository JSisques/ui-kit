import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Badge, badgeVariants } from '../index.js';

afterEach(cleanup);

describe('Badge', () => {
  it('should show its text, as primary by default', () => {
    render(<Badge>New</Badge>);

    expect(screen.getByText('New').classList.contains('bg-primary')).toBe(true);
  });

  it.each([
    ['primary', ['bg-primary', 'text-primary-foreground']],
    ['secondary', ['bg-secondary', 'text-secondary-foreground']],
    ['outline', ['border-input', 'bg-background']],
    ['success', ['bg-success', 'text-success-foreground']],
    ['warning', ['bg-warning', 'text-warning-foreground']],
    ['destructive', ['bg-destructive', 'text-destructive-foreground']],
  ] as const)('should use the colors of %s', (variant, classes) => {
    render(<Badge variant={variant}>Status</Badge>);

    for (const name of classes) expect(screen.getByText('Status').classList.contains(name), name).toBe(true);
  });

  it('should not be taller than the line of a table cell', () => {
    render(<Badge>Paid</Badge>);

    const { classList } = screen.getByText('Paid');
    // 20px with its border, at the top of the 20px line so the baseline cannot make the line grow.
    for (const name of ['h-5', 'border', 'align-top', 'whitespace-nowrap']) expect(classList.contains(name), name).toBe(true);
  });

  it('should give a link its look, with a focus ring and a hover that only a link has', () => {
    render(
      <a href="/orders" className={badgeVariants({ variant: 'secondary' })}>
        Orders
      </a>,
    );

    const { classList } = screen.getByRole('link', { name: 'Orders' });
    expect(classList.contains('bg-secondary')).toBe(true);
    expect(classList.contains('focus-visible:ring-2')).toBe(true);
    expect(classList.contains('[a]:hover:bg-secondary/80')).toBe(true);
    expect([...classList].filter((name) => name.startsWith('hover:'))).toEqual([]);
  });

  // Faded over the light page, these two colors no longer reach the contrast of WCAG AA.
  it.each(['success', 'warning'] as const)('should underline a %s link on hover, without fading its color', (variant) => {
    render(
      <a href="/orders" className={badgeVariants({ variant })}>
        Orders
      </a>,
    );

    const { className, classList } = screen.getByRole('link');
    expect(classList.contains('[a]:hover:underline')).toBe(true);
    expect(className).not.toContain('hover:bg-');
  });

  it('should let className win over its own classes', () => {
    render(
      <Badge variant="destructive" className="bg-primary">
        Late
      </Badge>,
    );

    const { classList } = screen.getByText('Late');
    expect(classList.contains('bg-primary')).toBe(true);
    expect(classList.contains('bg-destructive')).toBe(false);
  });
});
