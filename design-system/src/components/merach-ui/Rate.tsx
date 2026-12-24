import { useState } from 'react';
import { Star } from 'lucide-react';
import { clamp, cn, finiteOr, useControllableState, type MerachCommonProps } from './utils';

/* Rating control with optional half steps and read-only display. */

export type MerachRateSize = 'sm' | 'md' | 'lg';

export interface MerachRateProps extends MerachCommonProps {
  value?: number;
  /** @default 0 */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /**
   * Number of stars (1–100).
   * @default 5
   */
  count?: number;
  /** @default false */
  allowHalf?: boolean;
  /** @default false */
  readOnly?: boolean;
  /** @default false */
  disabled?: boolean;
  /** @default "md" */
  size?: MerachRateSize;
  /** @default 评分 */
  ariaLabel?: string;
  /** Complete localized accessible name for a read-only rating. */
  ratingLabel?: string;
}

const STAR_SIZE = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
} as const;

const GAP = {
  sm: 'gap-0.5',
  md: 'gap-1',
  lg: 'gap-1.5',
} as const;

export const Rate: React.FC<MerachRateProps> = ({
  value: valueProp,
  defaultValue = 0,
  onChange,
  count: countProp = 5,
  allowHalf = false,
  readOnly = false,
  disabled = false,
  size = 'md',
  className,
  style,
  ariaLabel,
  ratingLabel,
}) => {
  const count = clamp(Math.trunc(finiteOr(countProp, 5)), 1, 100);
  const tick = allowHalf ? 0.5 : 1;
  const interactive = !readOnly && !disabled;
  const normalize = (value: number) => {
    const bounded = clamp(finiteOr(value, 0), 0, count);
    return interactive ? Math.round(bounded / tick) * tick : bounded;
  };
  const [storedValue, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue: normalize(defaultValue),
    finalValue: 0,
    onChange,
  });
  const [hover, setHover] = useState<number | null>(null);
  const value = normalize(storedValue);
  const shown = interactive && hover !== null ? clamp(hover, 0, count) : value;
  const label = ariaLabel ?? '评分';
  const valueText = `${value} / ${count} 星`;

  const valueFromEvent = (e: React.MouseEvent<HTMLSpanElement>, index: number): number => {
    if (!allowHalf) return index + 1;
    const bounds = e.currentTarget.getBoundingClientRect();
    const offset = e.clientX - bounds.left;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const firstHalf = rtl ? offset >= bounds.width / 2 : offset < bounds.width / 2;
    return index + (firstHalf ? 0.5 : 1);
  };

  return (
    <div
      role={readOnly ? 'img' : 'slider'}
      aria-label={readOnly ? ratingLabel ?? `${label} ${valueText}` : label}
      aria-valuemin={readOnly ? undefined : 0}
      aria-valuemax={readOnly ? undefined : count}
      aria-valuenow={readOnly ? undefined : value}
      aria-valuetext={readOnly ? undefined : valueText}
      aria-disabled={!readOnly && disabled ? true : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={(e) => {
        if (!interactive || e.altKey || e.ctrlKey || e.metaKey) return;
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
        const moveBy = (direction: number) =>
          setValue((previous) => normalize(normalize(previous) + direction * tick));
        switch (e.key) {
          case 'Home': setValue(0); break;
          case 'End': setValue(count); break;
          case 'ArrowUp': moveBy(1); break;
          case 'ArrowDown': moveBy(-1); break;
          case 'ArrowRight': moveBy(rtl ? -1 : 1); break;
          case 'ArrowLeft': moveBy(rtl ? 1 : -1); break;
          default: return;
        }
        e.preventDefault();
        setHover(null);
      }}
      onMouseLeave={() => setHover(null)}
      className={cn(
        'inline-flex w-fit flex-wrap items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]',
        GAP[size],
        interactive ? 'cursor-pointer' : 'cursor-default',
        disabled && 'opacity-50',
        className,
      )}
      style={style}
    >
      {Array.from({ length: count }, (_, i) => {
        const fill = clamp(shown - i, 0, 1);
        return (
          <span
            key={i}
            aria-hidden
            className={cn('relative inline-flex items-center justify-center', interactive && 'min-h-6 min-w-6')}
            onMouseMove={interactive ? (e) => setHover(valueFromEvent(e, i)) : undefined}
            onClick={interactive ? (e) => {
              e.currentTarget.parentElement?.focus({ preventScroll: true });
              setValue(valueFromEvent(e, i));
            } : undefined}
          >
            <Star
              className={cn(STAR_SIZE[size], 'fill-[var(--default)] text-[var(--muted)]')}
              strokeWidth={1.5}
            />
            {fill > 0 && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className={cn('relative block', STAR_SIZE[size])}>
                  <Star
                    className={cn(
                      STAR_SIZE[size],
                      'fill-[#0369A1] text-[#0369A1] dark:fill-[#14C3FF] dark:text-[#14C3FF]',
                      '[clip-path:inset(0_var(--star-clip)_0_0)] rtl:[clip-path:inset(0_0_0_var(--star-clip))]',
                    )}
                    strokeWidth={1.5}
                    style={{ '--star-clip': `${(1 - fill) * 100}%` } as React.CSSProperties}
                  />
                </span>
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
};

Rate.displayName = 'Merach.Rate';
