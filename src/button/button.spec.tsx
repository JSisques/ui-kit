import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, buttonVariants } from '../index.js';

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

  it('should stay as it was without loading', () => {
    render(
      <>
        <Button>Send</Button>
        <Button loading={false} disabled>
          Off
        </Button>
        <Button disabled focusableWhenDisabled>
          Next
        </Button>
      </>,
    );

    const own = { type: 'button', tabindex: '0', class: buttonVariants({}) };
    const rendered = screen
      .getAllByRole('button')
      .map((button) => [button.innerHTML, Object.fromEntries([...button.attributes].map(({ name, value }) => [name, value]))]);
    expect(rendered).toEqual([
      ['Send', own],
      ['Off', { ...own, disabled: '', 'data-disabled': '' }],
      ['Next', { ...own, 'aria-disabled': 'true', 'data-disabled': '' }],
    ]);
  });

  it('should say that it is busy while loading, with a decorative spinner and the same name', () => {
    render(<Button loading>Send</Button>);

    const button = screen.getByRole('button', { name: 'Send' });
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(button.querySelector('svg')!.classList.contains('motion-reduce:animate-none')).toBe(true);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('should not be pressed while loading, not even to send its form', () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <input />
        <Button type="submit" loading onClick={onClick} disabled={false}>
          Send
        </Button>
      </form>,
    );
    const button = screen.getByRole('button');

    // The click of the pointer can start on the text or the drawing. Enter in an input clicks the button itself.
    for (const target of [button, screen.getByText('Send'), button.querySelector('svg')!]) {
      expect(fireEvent.click(target)).toBe(false);
    }
    // Enter and Space on the button: preventing them cancels the click of the browser.
    expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(false);
    expect(fireEvent.keyDown(button, { key: ' ' })).toBe(false);

    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should keep the focus when it starts to load', () => {
    const { rerender } = render(<Button>Send</Button>);
    const button = screen.getByRole('button');
    button.focus();

    rerender(<Button loading>Send</Button>);

    expect(document.activeElement).toBe(button);
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.tabIndex).toBe(0);
    expect(fireEvent.keyDown(button, { key: 'Tab' })).toBe(true);
  });

  it('should keep its width while loading: the children stay in place, invisible, under the spinner', () => {
    render(
      <Button loading>
        <svg data-testid="icon" />
        Send
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Send' });
    const [content, overlay] = [...button.children];
    expect(content!.contains(screen.getByTestId('icon'))).toBe(true);
    expect(content!.textContent).toBe('Send');
    // Not `invisible` nor `hidden`: they would take the name away.
    expect(content!.className).toBe('inline-flex items-center gap-[inherit] opacity-0');
    expect(overlay!.className).toBe('absolute inset-0 flex items-center justify-center');
    expect(button.classList.contains('relative')).toBe(true);
  });

  it('should let className win while loading', () => {
    render(
      <Button loading className="absolute bg-secondary">
        Send
      </Button>,
    );
    const { classList } = screen.getByRole('button');

    expect(['absolute', 'bg-secondary'].every((name) => classList.contains(name))).toBe(true);
    expect(['relative', 'bg-primary'].some((name) => classList.contains(name))).toBe(false);
  });
});
