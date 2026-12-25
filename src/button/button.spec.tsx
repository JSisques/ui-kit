import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../index.js';

afterEach(cleanup);

describe('Button', () => {
  it('should not send the form around it unless its type is submit', () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Cancel</Button>
        <Button type="submit">Send</Button>
      </form>,
    );

    screen.getByRole('button', { name: 'Cancel' }).click();
    expect(onSubmit).not.toHaveBeenCalled();

    screen.getByRole('button', { name: 'Send' }).click();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('should let className win over the classes of the variant', () => {
    render(
      <Button variant="destructive" className="bg-primary">
        Delete
      </Button>,
    );

    const { classList } = screen.getByRole('button');
    expect(classList.contains('bg-primary')).toBe(true);
    expect(classList.contains('bg-destructive')).toBe(false);
    expect(classList.contains('text-destructive-foreground')).toBe(true);
  });
});
