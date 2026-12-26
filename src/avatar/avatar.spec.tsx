import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Avatar, AvatarGroup } from '../index.js';

/** The images that Base UI loads before it shows them. */
let images: HTMLImageElement[] = [];

beforeEach(() => {
  images = [];
  const NativeImage = window.Image;
  vi.stubGlobal(
    'Image',
    class extends NativeImage {
      constructor() {
        super();
        images.push(this);
      }
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function finish(event: 'load' | 'error') {
  act(() => images.forEach((image) => image.dispatchEvent(new Event(event))));
}

const people = (count: number) => Array.from({ length: count }, (_, index) => <Avatar key={index} alt={`Person ${index}`} fallback={`P${index}`} />);

describe('Avatar', () => {
  it('should show the fallback while the image loads, and then the image', () => {
    render(<Avatar src="/ana.png" alt="Ana" fallback="AN" />);

    expect(screen.getByText('AN')).toBeDefined();
    expect(document.querySelector('img')).toBeNull();
    finish('load');

    expect(document.querySelector('img')?.getAttribute('src')).toBe('/ana.png');
    expect(screen.queryByText('AN')).toBeNull();
  });

  it('should show the fallback when the image fails, and without an image', () => {
    render(<Avatar src="/nope.png" alt="Ana" fallback="AN" />);
    finish('error');
    expect(screen.getByText('AN')).toBeDefined();
    cleanup();

    render(<Avatar alt="Ana" fallback="AN" />);
    expect(screen.getByText('AN')).toBeDefined();
  });

  it('should have the name once, with the fallback and with the image', () => {
    render(<Avatar src="/ana.png" alt="Ana" fallback="AN" />);

    expect(screen.getAllByRole('img').map((element) => element.getAttribute('aria-label'))).toEqual(['Ana']);
    finish('load');
    expect(document.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(screen.getByRole('img', { name: 'Ana' }).contains(document.querySelector('img'))).toBe(true);
  });

  it('should be nothing for a screen reader when the name is next to it', () => {
    const { container } = render(<Avatar alt="" fallback="AN" />);

    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it.each([
    ['sm', 'size-6'],
    ['md', 'size-9'],
    ['lg', 'size-12'],
  ] as const)('should have the size %s', (size, className) => {
    render(<Avatar alt="Ana" fallback="AN" size={size} />);

    expect(screen.getByRole('img').classList).toContain(className);
  });

  it('should let className win over its own classes', () => {
    render(<Avatar alt="Ana" fallback="AN" className="rounded-md" />);

    expect(screen.getByRole('img').classList).toContain('rounded-md');
    expect(screen.getByRole('img').classList).not.toContain('rounded-full');
  });
});

describe('AvatarGroup', () => {
  const names = () => screen.getAllByRole('img').map((element) => element.getAttribute('aria-label'));

  it('should replace the ones over the maximum by how many they are', () => {
    render(
      <AvatarGroup max={2} moreLabel={(count) => `${count} more people`}>
        {people(5)}
      </AvatarGroup>,
    );

    expect(names()).toEqual(['Person 0', 'Person 1', '3 more people']);
    expect(screen.getByRole('img', { name: '3 more people' }).textContent).toBe('+3');
  });

  it('should have no count when all of them fit, or without a maximum', () => {
    render(
      <AvatarGroup max={3} moreLabel={(count) => `${count} more people`}>
        {people(3)}
      </AvatarGroup>,
    );
    expect(names()).toEqual(['Person 0', 'Person 1', 'Person 2']);
    cleanup();

    render(<AvatarGroup>{people(9)}</AvatarGroup>);
    expect(names()).toHaveLength(9);
  });

  it('should give its size to every avatar and to the count', () => {
    render(
      <AvatarGroup size="lg" max={1} moreLabel={String}>
        {people(3)}
      </AvatarGroup>,
    );

    for (const avatar of screen.getAllByRole('img')) {
      expect(avatar.classList).toContain('size-12');
      expect(avatar.classList).not.toContain('size-9');
    }
  });

  it('should let className win over its own classes', () => {
    const { container } = render(<AvatarGroup className="-space-x-4">{people(2)}</AvatarGroup>);

    expect(container.firstElementChild?.classList).toContain('-space-x-4');
    expect(container.firstElementChild?.classList).not.toContain('-space-x-1.5');
  });
});
