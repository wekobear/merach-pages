import type { ReactNode } from 'react';
import { cn, finiteOr, type MerachIntent, type MerachCommonProps } from './utils';

/* Numeric or dot badge, optionally anchored to a trigger. */

export type MerachBadgeIntent = MerachIntent;

export interface MerachBadgeProps extends MerachCommonProps {
  value?: number | string;
  /**
   * Clamp numeric values, rendered as `99+`.
   * @default 99
   */
  max?: number;
  /**
   * Render a dot instead of the value.
   * @default false
   */
  dot?: boolean;
  /** @default "danger" */
  intent?: MerachBadgeIntent;
  /** Trigger content; when omitted the badge renders standalone. */
  children?: ReactNode;
}

const INTENT_CLASSES: Record<MerachBadgeIntent, string> = {
  default: 'bg-[var(--default-hover)] text-[var(--foreground)] dark:bg-[#33333b]',
  // Black on Star River Blue has a 10.28:1 contrast ratio (AAA).
  brand: 'bg-[#14C3FF] text-black',
  success: 'bg-[#08D994] text-black',
  warning: 'bg-[#FF7049] text-black',
  danger: 'bg-[#D32F2F] text-white',
  info: 'bg-[#0077A8] text-white',
};

export const Badge: React.FC<MerachBadgeProps> = ({
  value,
  max = 99,
  dot = false,
  intent = 'danger',
  children,
  className,
  style,
}) => {
  const cap = Math.max(0, Math.floor(finiteOr(max, 99)));
  const display = typeof value === 'number'
    ? Number.isFinite(value) ? (value > cap ? `${cap}+` : value) : undefined
    : value;
  if (!dot && (display == null || display === '')) return <>{children}</>;

  const bubble = dot ? (
    <span
      style={style}
      aria-hidden
      className={cn(
        'block h-2.5 w-2.5 rounded-full ring-2 ring-[var(--surface)]',
        INTENT_CLASSES[intent],
        className,
      )}
    />
  ) : (
    <span
      style={style}
      className={cn(
        'inline-flex h-[18px] min-w-[18px] items-center justify-center px-1 text-[11px] font-semibold leading-none tabular-nums rounded-full',
        INTENT_CLASSES[intent],
        className,
      )}
    >
      {display}
    </span>
  );

  if (children === undefined) return bubble;

  return (
    <span className="relative inline-flex">
      {children}
      <span className="absolute -right-1.5 -top-1.5 flex items-center justify-center">
        {bubble}
      </span>
    </span>
  );
};

Badge.displayName = 'Merach.Badge';
