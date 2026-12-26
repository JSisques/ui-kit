import { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import { cva, type VariantProps } from 'class-variance-authority';
import { Children, type ComponentProps, createContext, type ReactNode, useContext } from 'react';
import { cn } from '../cn.js';

const avatarVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-medium text-secondary-foreground select-none',
  {
    variants: {
      size: {
        sm: 'size-6 text-[0.625rem]',
        md: 'size-9 text-sm',
        lg: 'size-12 text-base',
      },
    },
  },
);

type TAvatarSize = NonNullable<VariantProps<typeof avatarVariants>['size']>;

// They grow with the size: with more, the next avatar would cover the initials.
const overlaps: Record<TAvatarSize, string> = { sm: '-space-x-1', md: '-space-x-1.5', lg: '-space-x-2' };

const GroupSizeContext = createContext<TAvatarSize | undefined>(undefined);

export interface IAvatarProps extends Omit<ComponentProps<'span'>, 'children' | 'role'> {
  src?: string | undefined;
  /** What a screen reader says, such as the name of the person. Leave it empty when the name is already next to it. */
  alt: string;
  /** What it shows without an image, while it loads and when it fails, such as initials or an icon. */
  fallback: ReactNode;
  /** Inside an `AvatarGroup`, it is the one of the group. */
  size?: TAvatarSize | undefined;
}

/** The picture of a person. */
export function Avatar({ src, alt, fallback, size, className, ...props }: IAvatarProps) {
  const groupSize = useContext(GroupSizeContext);

  return (
    // The name is here and not in the image, so it is the same with the fallback, and only once.
    <BaseAvatar.Root
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      className={cn(avatarVariants({ size: groupSize ?? size ?? 'md' }), className)}
      {...props}
    >
      <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />
      <BaseAvatar.Fallback className="inline-flex">{fallback}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}

type TAvatarGroupLimit =
  | {
      /** How many avatars it shows. The others are a last circle with how many they are. */
      max: number;
      /** What a screen reader says for that circle, such as "3 more people". */
      moreLabel: (count: number) => string;
    }
  | { max?: undefined; moreLabel?: undefined };

export type TAvatarGroupProps = ComponentProps<'div'> & TAvatarGroupLimit & { size?: TAvatarSize | undefined };

/** Several avatars, one over the other. */
export function AvatarGroup({ max, moreLabel, size = 'md', className, children, ...props }: TAvatarGroupProps) {
  const avatars = Children.toArray(children);
  const hidden = max === undefined ? 0 : Math.max(0, avatars.length - max);

  return (
    <GroupSizeContext value={size}>
      {/* `ring` and not `border`, which would make the image smaller. */}
      <div className={cn('flex *:ring-2 *:ring-background', overlaps[size], className)} {...props}>
        {hidden > 0 ? avatars.slice(0, max) : avatars}
        {hidden > 0 && moreLabel && <Avatar alt={moreLabel(hidden)} fallback={`+${hidden}`} />}
      </div>
    </GroupSizeContext>
  );
}
