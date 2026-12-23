import { clamp, cn, finiteOr, MERACH, type MerachCommonProps } from './utils';

/* Progress bar with optional label and theme-aware track. */

export interface MerachProgressProps extends MerachCommonProps {
  /** 0 – 100. */
  percent: number;
  /** @default false */
  showText?: boolean;
  /** Optional label rendered above the bar (left) with the % (right). */
  label?: string;
  /** @default label, falling back to 进度 */
  ariaLabel?: string;
  /**
   * Bar fill color; defaults to Star River Blue.
   * @default "#14C3FF"
   */
  color?: string;
  /**
   * Track height in pixels.
   * @default 8
   */
  strokeHeight?: number;
  /**
   * Use white/transparent track + light text when placed on dark surfaces.
   * @default false
   */
  darkSurface?: boolean;
}

export const Progress: React.FC<MerachProgressProps> = ({
  percent,
  showText = false,
  label,
  ariaLabel,
  color = MERACH.starRiver,
  strokeHeight = 8,
  darkSurface = false,
  className,
  style,
}) => {
  const safe = clamp(Number.isNaN(percent) ? 0 : percent, 0, 100);

  return (
    <div className={cn('w-full', className)} style={style}>
      {(label || showText) && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label && (
            <span
              className={cn(
                'text-[13px] font-medium',
                darkSurface ? 'text-white/85' : 'text-[var(--foreground)]',
              )}
            >
              {label}
            </span>
          )}
          {showText && (
            <span
              className={cn(
                'text-[13px] font-semibold tabular-nums',
                darkSurface ? 'text-white/85' : 'text-[var(--foreground)]',
              )}
            >
              {Math.round(safe)}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(safe)}
        aria-label={ariaLabel ?? label ?? '进度'}
        className={cn(
          'w-full overflow-hidden rounded-full',
          darkSurface ? 'bg-white/15' : 'bg-[var(--default)]',
        )}
        style={{ height: Math.max(0, finiteOr(strokeHeight, 8)) }}
      >
        <div
          className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${safe}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

Progress.displayName = 'Merach.Progress';
