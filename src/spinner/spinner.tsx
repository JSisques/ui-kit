import { cn } from '../cn.js';

/** The drawing alone, for a component that already says that it is busy, such as a button that loads. It is not public. */
export function SpinnerDrawing({ className }: { className?: string | undefined }) {
  return (
    <svg
      aria-hidden="true"
      className={cn('size-4 shrink-0 animate-spin motion-reduce:animate-none', className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      {/* Spokes that fade: they still read as loading when reduced motion stops the spin. */}
      {Array.from({ length: 8 }, (_, index) => (
        <path key={index} d="M12 3v4" opacity={(index + 1) / 8} transform={`rotate(${index * 45} 12 12)`} />
      ))}
    </svg>
  );
}

export interface ISpinnerProps {
  /** What a screen reader says while it is on screen, such as "Loading orders". */
  label: string;
  className?: string | undefined;
}

/** Says that something is running. */
export function Spinner({ label, className }: ISpinnerProps) {
  return (
    // A status with its text, not an image with a name: a screen reader can announce it without going to it.
    <span role="status" className={cn('inline-flex size-4 shrink-0', className)}>
      <SpinnerDrawing className="size-full" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
