import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Spinner } from '../index.js';

afterEach(cleanup);

describe('Spinner', () => {
  it('should say its label to a screen reader and hide the drawing', () => {
    render(<Spinner label="Loading orders" />);

    const status = screen.getByRole('status');
    expect(status.textContent).toBe('Loading orders');
    expect(screen.getByText('Loading orders').classList.contains('sr-only')).toBe(true);
    expect(status.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('should stop spinning with reduced motion, and keep a drawing with the color of the text', () => {
    render(<Spinner label="Loading" />);
    const svg = screen.getByRole('status').querySelector('svg')!;

    expect(svg.classList.contains('animate-spin')).toBe(true);
    expect(svg.classList.contains('motion-reduce:animate-none')).toBe(true);
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    // Spokes that fade read as loading when they do not move, which a plain circle does not.
    expect(new Set([...svg.querySelectorAll('path')].map((path) => path.getAttribute('opacity'))).size).toBe(8);
  });

  it('should let className win over its own classes', () => {
    render(<Spinner label="Loading" className="size-8" />);
    const { classList } = screen.getByRole('status');

    expect(classList.contains('size-8')).toBe(true);
    expect(classList.contains('size-4')).toBe(false);
  });
});
