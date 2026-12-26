import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Alert } from '../index.js';

afterEach(cleanup);

describe('Alert', () => {
  it('should show the title and the description, with no heading', () => {
    render(<Alert title="Could not load" description="The server did not answer" />);

    expect(screen.getByText('Could not load').tagName).toBe('P');
    expect(screen.getByText('The server did not answer')).toBeTruthy();
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('should be announced only when the application gives it a role', () => {
    const { rerender } = render(<Alert title="Could not load" />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();

    rerender(<Alert role="alert" title="Could not load" />);
    expect(screen.getByRole('alert').textContent).toBe('Could not load');

    rerender(<Alert role="status" title="Saved" />);
    expect(screen.getByRole('status').textContent).toBe('Saved');
  });

  it('should put the color of warning only in its border, because it cannot be read as a text', () => {
    render(<Alert role="status" variant="warning" title="Title" />);

    expect(screen.getByRole('status').classList.contains('border-warning')).toBe(true);
    expect(screen.getByText('Title').className).not.toContain('text-warning');
  });

  it.each(['success', 'destructive'] as const)('should put the color of %s in its border and its title', (variant) => {
    render(<Alert role="status" variant={variant} title="Title" description="Text" />);

    const { classList } = screen.getByRole('status');
    expect(classList.contains(`border-${variant}`)).toBe(true);
    expect(classList.contains('bg-card')).toBe(true);
    expect(screen.getByText('Title').classList.contains(`text-${variant}`)).toBe(true);
    expect(screen.getByText('Text').classList.contains(`text-${variant}`)).toBe(false);
  });

  it('should have no color of a meaning when it is neutral', () => {
    render(<Alert role="status" title="Title" />);

    const classes = `${screen.getByRole('status').className} ${screen.getByText('Title').className}`;
    expect(classes).not.toMatch(/success|warning|destructive/);
  });

  it('should let the user use its action', () => {
    const onRetry = vi.fn();
    render(<Alert title="Could not load" action={<button onClick={onRetry}>Try again</button>} />);

    screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('should let className win over its own classes', () => {
    render(<Alert role="status" variant="success" title="Saved" className="border-warning bg-background" />);

    const { classList } = screen.getByRole('status');
    expect(classList.contains('border-warning')).toBe(true);
    expect(classList.contains('bg-background')).toBe(true);
    expect(classList.contains('border-success')).toBe(false);
    expect(classList.contains('bg-card')).toBe(false);
  });
});
