import { useState } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn, type MerachIntent, type MerachCommonProps } from './utils';

/* Homepage label with a 4px default radius and a 200px pill option for search suggestions. */

export type MerachTagVariant = 'solid' | 'soft' | 'outline';
export type MerachTagSize = 'sm' | 'md';
export type MerachTagShape = 'default' | 'pill';

export interface MerachTagProps extends MerachCommonProps {
  /** @default "soft" */
  variant?: MerachTagVariant;
  /** @default "default" */
  intent?: MerachIntent;
  /** @default "md" */
  size?: MerachTagSize;
  /**
   * `default` = 4px crisp badge; `pill` = 200px search suggestion capsule.
   * @default "default"
   */
  shape?: MerachTagShape;
  /** @default false */
  closeable?: boolean;
  onClose?: () => void;
  icon?: ReactNode;
  children?: ReactNode;
}

interface Tone {
  solid: string;
  soft: string;
  outline: string;
}

const TONES: Record<MerachIntent, Tone> = {
  default: {
    solid: 'bg-[var(--default)] text-[var(--default-foreground)]',
    soft: 'bg-[var(--default)]/70 text-[var(--merach-gray-7)]',
    outline: 'border border-[var(--merach-gray-3)] text-[var(--merach-gray-7)]',
  },
  brand: {
    solid: 'bg-[#14C3FF] text-black',
    soft: 'bg-[#14C3FF]/12 text-[#006B99] dark:text-[#14C3FF]',
    outline: 'border border-[#14C3FF]/60 text-[#006B99] dark:text-[#14C3FF]',
  },
  success: {
    solid: 'bg-[#08D994] text-black',
    soft: 'bg-[#08D994]/12 text-[#066A50] dark:text-[#08D994]',
    outline: 'border border-[#08D994]/55 text-[#066A50] dark:text-[#08D994]',
  },
  warning: {
    solid: 'bg-[#FF7049] text-black',
    soft: 'bg-[#FF7049]/12 text-[#B93812] dark:text-[#FF7049]',
    outline: 'border border-[#FF7049]/55 text-[#B93812] dark:text-[#FF7049]',
  },
  danger: {
    solid: 'bg-[#D32F2F] text-white',
    soft: 'bg-[#D32F2F]/10 text-[#B71C1C] dark:text-[#FF6B66]',
    outline: 'border border-[#D32F2F]/50 text-[#B71C1C] dark:text-[#FF6B66]',
  },
  info: {
    solid: 'bg-[#179DFC] text-black',
    soft: 'bg-[#179DFC]/12 text-[#006B99] dark:text-[#179DFC]',
    outline: 'border border-[#179DFC]/55 text-[#006B99] dark:text-[#179DFC]',
  },
};

export const Tag: React.FC<MerachTagProps> = ({
  variant = 'soft',
  intent = 'default',
  size = 'md',
  shape = 'default',
  closeable = false,
  onClose,
  icon,
  children,
  className,
  style,
}) => {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const tone = TONES[intent];
  return (
    <span
      className={cn(
        'inline-flex w-fit select-none items-center gap-1 whitespace-nowrap font-medium tracking-[-0.01em]',
        shape === 'pill' ? 'rounded-[200px]' : 'rounded-[4px]',
        size === 'sm' ? 'h-5.5 px-2 text-[11px]' : 'h-6.5 px-2.5 text-[12px]',
        tone[variant],
        className,
      )}
      style={style}
    >
      {icon && <span className="inline-flex items-center" aria-hidden>{icon}</span>}
      {children}
      {closeable && (
        <button
          type="button"
          aria-label="移除标签"
          onClick={onClose ?? (() => setDismissed(true))}
          className="ml-0.5 -my-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-current"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
};

Tag.displayName = 'Merach.Tag';
