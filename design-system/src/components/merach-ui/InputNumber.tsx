import { useLayoutEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { clamp, cn, decimalPlaces, finiteOr, formatFixed, normalizeDigits, normalizeRange, parseDecimal, roundToDigits, useControllableState, type MerachSize, type MerachCommonProps } from './utils';

/* 4px numeric field with precision-aware stepping and ArrowUp/ArrowDown support. */

export interface MerachInputNumberProps extends MerachCommonProps {
  value?: number;
  /** @default 0 */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** @default 0 */
  min?: number;
  /** @default 9999 */
  max?: number;
  /** @default 1 */
  step?: number;
  /**
   * Fixed decimal precision. Defaults to the precision of the step and bounds.
   * @default maximum decimal precision of step, min and max
   */
  digits?: number;
  /** @default "md" */
  size?: MerachSize;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  readOnly?: boolean;
  /** Right-side unit, e.g. `kg` / `min`. */
  unit?: string;
  id?: string;
  /** @default 数值 when id is omitted */
  ariaLabel?: string;
  decreaseLabel?: string;
  increaseLabel?: string;
}

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'h-8 text-[13px]',
  md: 'h-10 text-[14px]',
  lg: 'h-11 text-[15px]',
};

const BUTTON_SIZE: Record<MerachSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

export const InputNumber: React.FC<MerachInputNumberProps> = ({
  value: valueProp,
  defaultValue = 0,
  onChange,
  min: minProp = 0,
  max: maxProp = 9999,
  step: stepProp = 1,
  digits,
  size = 'md',
  disabled = false,
  readOnly = false,
  unit,
  className,
  style,
  id,
  ariaLabel,
  decreaseLabel = '减少',
  increaseLabel = '增加',
}) => {
  const { min, max, step } = normalizeRange(minProp, maxProp, stepProp, 9999);
  const places = normalizeDigits(digits ?? Math.max(decimalPlaces(step), decimalPlaces(min), decimalPlaces(max)));
  const normalize = (number: number) => {
    if (number <= min) return min;
    if (number >= max) return max;
    return clamp(roundToDigits(finiteOr(number, min), places), min, max);
  };
  const [storedValue, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue: normalize(defaultValue),
    finalValue: min,
    onChange,
  });
  const value = normalize(finiteOr(storedValue, min));
  const format = (number: number) => formatFixed(number, Math.max(places, decimalPlaces(number)));
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const draftRef = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (disabled || readOnly) {
      draftRef.current = null;
      setDraft(null);
    }
  }, [disabled, readOnly]);

  const updateDraft = (text: string | null) => {
    draftRef.current = text;
    setDraft(text);
  };

  const commit = () => {
    const raw = draftRef.current;
    if (raw === null) return;
    updateDraft(null);
    if (disabled || readOnly) return;
    const parsed = parseDecimal(raw);
    if (parsed !== undefined) setValue(normalize(parsed));
  };

  const draftValue = draft === null ? value : normalize(parseDecimal(draft) ?? value);
  const tick = Math.max(step, 10 ** -places);
  const stepTo = (dir: 1 | -1, button?: HTMLButtonElement) => {
    if (disabled || readOnly) return;
    // A keyboard step can disable its own button. Keep focus in the field at the limit.
    if (button?.matches(':focus') && (dir < 0 ? draftValue - tick <= min : draftValue + tick >= max)) {
      inputRef.current?.focus({ preventScroll: true });
    }
    const raw = draftRef.current;
    const parsed = raw === null ? undefined : parseDecimal(raw);
    updateDraft(null);
    setValue((previous) => normalize(normalize(finiteOr(parsed ?? previous, min)) + dir * tick));
  };

  const minusDisabled = disabled || readOnly || (draft === null && draftValue <= min);
  const plusDisabled = disabled || readOnly || (draft === null && draftValue >= max);

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] transition-[border-color,box-shadow] duration-200 hover:border-black/22 dark:hover:border-white/30',
        'focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
        disabled && 'cursor-not-allowed opacity-40',
        className,
      )}
      style={style}
    >
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={minusDisabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={event => stepTo(-1, event.currentTarget)}
        className={cn(
          'flex shrink-0 cursor-pointer items-center justify-center rounded-l-[3px] text-[var(--muted)] transition-colors hover:bg-[var(--default)] hover:text-[var(--foreground)]',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF]',
          'disabled:pointer-events-none disabled:opacity-35',
          BUTTON_SIZE[size],
        )}
      >
        <Minus className="h-4 w-4" />
      </button>

      <div className="flex h-full min-w-0 flex-1 items-center justify-center">
        <input
          ref={inputRef}
          id={id}
          aria-label={ariaLabel ?? (id ? undefined : '数值')}
          role="spinbutton"
          aria-valuenow={draftValue}
          aria-valuetext={unit ? `${format(draftValue)} ${unit}` : undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          inputMode="decimal"
          disabled={disabled}
          readOnly={readOnly}
          value={disabled || readOnly ? format(value) : draft ?? format(value)}
          onChange={(e) => updateDraft(e.currentTarget.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (disabled || readOnly || e.nativeEvent.isComposing) return;
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              stepTo(1);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              stepTo(-1);
            } else if (e.key === 'Enter') {
              if (draftRef.current !== null) e.preventDefault();
              commit();
            } else if (e.key === 'Escape' && draftRef.current !== null) {
              e.preventDefault();
              updateDraft(null);
            }
          }}
          className={cn(
            'w-full min-w-0 bg-transparent text-center font-medium tabular-nums text-[var(--foreground)] outline-none',
            SIZE_CLASSES[size],
          )}
        />
        {unit && (
          <span aria-hidden className="shrink-0 pr-2 text-[12px] text-[var(--muted)]">
            {unit}
          </span>
        )}
      </div>

      <button
        type="button"
        aria-label={increaseLabel}
        disabled={plusDisabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={event => stepTo(1, event.currentTarget)}
        className={cn(
          'flex shrink-0 cursor-pointer items-center justify-center rounded-r-[3px] text-[var(--muted)] transition-colors hover:bg-[var(--default)] hover:text-[var(--foreground)]',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF]',
          'disabled:pointer-events-none disabled:opacity-35',
          BUTTON_SIZE[size],
        )}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};

InputNumber.displayName = 'Merach.InputNumber';
