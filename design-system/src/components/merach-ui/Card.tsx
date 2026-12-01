import type { ReactNode } from 'react';
import { cn, type MerachCommonProps } from './utils';

/* Homepage card with a 6px container radius and optional hover elevation. */

export type MerachCardSurface = 'white' | 'warm' | 'neutral';

export interface MerachCardProps extends MerachCommonProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Right-side header accessory (action / link). */
  extra?: ReactNode;
  footer?: ReactNode;
  /** @default true */
  padded?: boolean;
  /**
   * Official homepage surface tone: white (#FFF), warm (#F9F8F5), neutral (#F6F6F6).
   * @default "white"
   */
  surface?: MerachCardSurface;
  /**
   * Lift the card slightly on hover (homepage -3px + soft elevation).
   * @default false
   */
  hoverable?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  /**
   * Accessible name for the card action when the heading is not plain text.
   * @default text title, falling back to 查看卡片
   */
  ariaLabel?: string;
}

const SURFACE_CLASS = {
  white: 'bg-[var(--surface)]',
  warm: 'bg-[var(--merach-gray-1)]',
  neutral: 'bg-[var(--merach-gray-surface)]',
} as const;

export const Card: React.FC<MerachCardProps> = ({
  title,
  subtitle,
  extra,
  footer,
  padded = true,
  surface = 'white',
  hoverable = false,
  children,
  className,
  style,
  onClick,
  ariaLabel,
}) => {
  const hasHeader = title != null || subtitle != null || extra != null;
  const actionName = ariaLabel ?? (typeof title === 'string' ? title : '查看卡片');
  const interactive = 'a[href], button, input, select, textarea, label, summary, [role="button"], [role="link"], [tabindex], [contenteditable]';
  return (
    <div
      className={cn(
        'relative isolate overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)]/70 shadow-[var(--surface-shadow)]',
        SURFACE_CLASS[surface],
        hoverable && 'motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:hover:-translate-y-[3px] hover:shadow-[var(--merach-shadow-card-hover)]',
        onClick && 'cursor-pointer',
        className,
      )}
      style={style}
      onClick={onClick ? (event) => {
        const target = event.target instanceof Element ? event.target.closest(interactive) : null;
        if (event.defaultPrevented || (target && event.currentTarget.contains(target))) return;
        event.stopPropagation();
        onClick();
      } : undefined}
    >
      {onClick && (
        <button
          type="button"
          aria-label={actionName}
          onClick={onClick}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--foreground)]"
        />
      )}
      {hasHeader && (
        <div
          className={cn(
            'flex items-start justify-between gap-3 border-b border-[var(--separator)]',
            padded ? 'p-5' : 'px-5 py-4',
          )}
        >
          <div className="min-w-0">
            {title != null && (
              <div className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--foreground)]">{title}</div>
            )}
            {subtitle && (
              <div className="mt-0.5 text-[12.5px] leading-snug text-[var(--muted)]">{subtitle}</div>
            )}
          </div>
          {extra && <div className="shrink-0">{extra}</div>}
        </div>
      )}
      <div className={padded ? 'p-5' : undefined}>{children}</div>
      {footer && (
        <div className={cn('border-t border-[var(--separator)]', padded ? 'p-5' : 'px-5 py-4')}>
          {footer}
        </div>
      )}
    </div>
  );
};

Card.displayName = 'Merach.Card';
