import { useLayoutEffect, useRef } from 'react';
import { clamp, cn, decimalPlaces, finiteOr, normalizeRange, roundToDigits, useControllableState, MERACH, type MerachCommonProps } from './utils';

/* Single-value range control with pointer, keyboard and optional tick marks. */

export interface MerachSliderProps extends MerachCommonProps {
  value?: number;
  /** @default min */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /**
   * Show the numeric value bubble at the right of the track.
   * @default false
   */
  showValue?: boolean;
  /** Suffix for the value bubble, e.g. `档` / `km/h`. */
  unit?: string;
  /** Tick marks: array of values or map value → label. */
  marks?: number[] | Record<number, string>;
  /**
   * Fill & thumb accent; defaults to Star River Blue.
   * @default MERACH.starRiver
   */
  color?: string;
  /** @default false */
  disabled?: boolean;
  /** @default 数值 */
  ariaLabel?: string;
}

export const Slider: React.FC<MerachSliderProps> = ({
  value: valueProp,
  defaultValue,
  onChange,
  min: minProp = 0,
  max: maxProp = 100,
  step: stepProp = 1,
  showValue = false,
  unit,
  marks,
  color,
  disabled = false,
  className,
  style,
  ariaLabel,
}) => {
  const { min, max, step } = normalizeRange(minProp, maxProp, stepProp, 100);
  const precision = Math.max(decimalPlaces(min), decimalPlaces(max), decimalPlaces(step));
  const normalize = (value: number) => clamp(finiteOr(value, min), min, max);
  const [storedValue, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue: normalize(defaultValue ?? min),
    finalValue: min,
    onChange,
  });
  const value = normalize(storedValue);
  const trackRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const inactive = disabled || min === max;

  useLayoutEffect(() => {
    if (!inactive || pointer.current === null) return;
    const track = trackRef.current;
    if (track?.hasPointerCapture(pointer.current)) track.releasePointerCapture(pointer.current);
    pointer.current = null;
  }, [inactive]);

  const segment = max - min;
  const percent = (number: number) => {
    if (segment === 0) return 0;
    return 100 * (Number.isFinite(segment)
      ? (number - min) / segment
      : (number / 2 - min / 2) / (max / 2 - min / 2));
  };
  const stepIndex = (number: number) => {
    const distance = number - min;
    return Number.isFinite(distance) ? distance / step : number / step - min / step;
  };
  const valueAt = (index: number, fallback: number) => {
    if (!Number.isFinite(index) || Math.abs(index) > Number.MAX_SAFE_INTEGER) return fallback;
    const offset = index * step;
    const number = Number.isFinite(offset) ? min + offset : (min / 2 + index * (step / 2)) * 2;
    return clamp(roundToDigits(number, precision), min, max);
  };
  const moveBy = (previous: number, direction: 1 | -1) => {
    const current = normalize(previous);
    const index = stepIndex(current);
    const nearest = Math.round(index);
    const aligned = valueAt(nearest, NaN) === current;
    const next = aligned ? nearest + direction : direction > 0 ? Math.ceil(index) : Math.floor(index);
    return valueAt(next, clamp(roundToDigits(current + direction * step, precision), min, max));
  };
  const updateFromPointer = (track: HTMLDivElement, clientX: number) => {
    const bounds = track.getBoundingClientRect();
    if (!bounds.width) return;
    let ratio = clamp((clientX - bounds.left) / bounds.width, 0, 1);
    if (getComputedStyle(track).direction === 'rtl') ratio = 1 - ratio;
    if (ratio === 0 || ratio === 1) {
      setValue(ratio === 0 ? min : max);
      return;
    }
    const raw = min * (1 - ratio) + max * ratio;
    const stepped = valueAt(Math.round(stepIndex(raw)), raw);
    // The upper bound is always reachable, including when the final interval is shorter than a step.
    setValue(max - raw < Math.abs(raw - stepped) ? max : stepped);
  };

  const markEntries: Array<[number, string?]> = Array.isArray(marks)
    ? [...new Set(marks)].map((mark) => [mark])
    : Object.entries(marks ?? {}).map(([key, label]) => [Number(key), label]);
  const position = percent(value);
  const displayValue = roundToDigits(value, Math.max(precision, 12));

  return (
    <div className={cn('grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3', disabled && 'opacity-50', className)} style={style}>
      <div
        ref={trackRef}
        role="slider"
        aria-label={ariaLabel ?? '数值'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={unit ? `${displayValue} ${unit}` : undefined}
        aria-disabled={inactive || undefined}
        tabIndex={inactive ? -1 : 0}
        onKeyDown={(e) => {
          if (inactive || e.altKey || e.ctrlKey || e.metaKey) return;
          const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
          switch (e.key) {
            case 'Home': setValue(min); break;
            case 'End': setValue(max); break;
            case 'ArrowUp': setValue((previous) => moveBy(previous, 1)); break;
            case 'ArrowDown': setValue((previous) => moveBy(previous, -1)); break;
            case 'ArrowRight': setValue((previous) => moveBy(previous, rtl ? -1 : 1)); break;
            case 'ArrowLeft': setValue((previous) => moveBy(previous, rtl ? 1 : -1)); break;
            default: return;
          }
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (inactive || e.button !== 0 || pointer.current !== null) return;
          const track = e.currentTarget;
          track.focus({ preventScroll: true });
          track.setPointerCapture(e.pointerId);
          pointer.current = e.pointerId;
          updateFromPointer(track, e.clientX);
        }}
        onPointerMove={(e) => {
          if (!inactive && pointer.current === e.pointerId) updateFromPointer(e.currentTarget, e.clientX);
        }}
        onPointerUp={(e) => {
          if (pointer.current !== e.pointerId) return;
          pointer.current = null;
          if (!inactive) updateFromPointer(e.currentTarget, e.clientX);
        }}
        onPointerCancel={(e) => {
          if (pointer.current === e.pointerId) pointer.current = null;
        }}
        onLostPointerCapture={(e) => {
          if (pointer.current === e.pointerId) pointer.current = null;
        }}
        className={cn(
          'group relative col-start-1 flex h-8 items-center rounded-full',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]',
          inactive ? 'cursor-not-allowed touch-auto' : 'cursor-pointer touch-none',
        )}
      >
        <div aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-white/14">
          <div
            className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-75"
            style={{ width: `${position}%`, backgroundColor: color ?? MERACH.starRiver }}
          />
        </div>
        <div
          aria-hidden
          className="absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_1px_5px_rgba(0,0,0,0.22)] ring-1 ring-black/10 motion-safe:transition-transform group-active:scale-90 dark:ring-white/25 rtl:translate-x-1/2"
          style={{ insetInlineStart: `${position}%` }}
        />
      </div>

      {showValue && (
        <span aria-hidden className="col-start-2 min-w-[52px] text-end text-[14px] font-semibold tabular-nums text-[var(--foreground)]">
          {displayValue}
          {unit && <span className="ms-0.5 text-[12px] font-normal">{unit}</span>}
        </span>
      )}

      {markEntries.some(([mark]) => mark >= min && mark <= max) && (
        <div aria-hidden className="relative col-start-1 mt-1 h-6">
          {markEntries.filter(([mark]) => mark >= min && mark <= max).map(([mark, label]) => {
            const pct = percent(mark);
            const alignClass =
              pct <= 2
                ? 'translate-x-0 text-left'
                : pct >= 98
                  ? '-translate-x-full text-right'
                  : '-translate-x-1/2 text-center rtl:translate-x-1/2';
            const tickAlign =
              pct <= 2 ? 'ml-0.5' : pct >= 98 ? 'ml-auto mr-0.5' : 'mx-auto';
            return (
              <div
                key={mark}
                className={cn('pointer-events-none absolute whitespace-nowrap', alignClass)}
                style={{ insetInlineStart: `${pct}%` }}
              >
                <span className={cn('block h-1.5 w-px bg-[var(--border)]', tickAlign)} />
                <span className="mt-0.5 block text-[11px] tabular-nums text-[var(--muted)]">
                  {label ?? mark}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

Slider.displayName = 'Merach.Slider';
