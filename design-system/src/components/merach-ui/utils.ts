import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

/** Join class strings, omitting false and empty values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export type MerachSize = 'sm' | 'md' | 'lg';

export type MerachIntent =
  | 'default'
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export interface MerachCommonProps {
  /** Extra classes for the component's styled element. */
  className?: string;
  /** Inline styles for the same element. */
  style?: CSSProperties;
}

/** Homepage palette and radius values. Star River Blue covers at most 6% of the design. */
export const MERACH = {
  /** 星河蓝 Star River Blue — primary brand accent (PMS 2995 C) */
  starRiver: '#14C3FF',
  /** Brand link text on light surfaces (--merach-primary-text). AA, 5.00:1 on white. */
  starRiverText: '#0077A8',
  /** 燃脂暖橙 Warm / promo / fat-burn */
  warm: '#FF7049',
  /** 深一号暖橙 — AA text shade of warm */
  warmText: '#B93812',
  /** 错误红 Error / destructive (WCAG AA 4.98:1 with white text) */
  error: '#D32F2F',
  /** 功率绿 Power / success */
  power: '#08D994',
  /** AA text shade of power green */
  powerText: '#066A50',
  /** 速感蓝 Speed / info */
  speed: '#179DFC',
  /** AA text shade of speed blue */
  speedText: '#0077A8',
  /** 静音蓝 Noise-reduction / calm */
  calm: '#A7C7FF',
  /** 官网纯黑 Primary dark CTA / active tab */
  black: '#000000',
  /** 暗夜黑 Midnight Black (PMS Black 6 C) */
  midnight: '#101820',
  /** 深色 3D 展台背景 */
  studioDark: '#040507',
  /** 移动端深色抽屉背景 */
  drawerDark: '#111111',
  /** 暖白浅灰表面 (--gray-1) */
  grayWarm: '#F9F8F5',
  /** 中性灰表面 (--gray-surface) */
  graySurface: '#F6F6F6',
  /** 边框与分割线 (--gray-3) */
  grayBorder: '#D9D9D6',
  /** 次要/未选中态文本 (--gray-6) */
  grayMuted: '#97999B',
  /** Secondary text on light surfaces (--merach-gray-7). AA, 5.97:1 on white. */
  grayText: '#5F646A',
  /** 暗色模式下的主操作前景（反白） */
  paper: '#FFFFFF',
  /** Homepage corner radii, in pixels. */
  radius: {
    button: 4,
    card: 6,
    modal: 16,
    pill: 200,
  },
} as const;

/** Options for components with controlled and uncontrolled state. */
export interface ControllableOptions<T> {
  /** Controlled value. When provided the component is fully controlled. */
  value?: T | undefined;
  /** Initial value for the uncontrolled mode. */
  defaultValue?: T | undefined;
  /** Fallback when neither value nor defaultValue is provided. */
  finalValue?: T;
  /** Fired on every committed change (controlled or not). */
  onChange?: (value: T) => void;
}

export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

type StateSetter<T, Previous = T> = (next: T | ((previous: Previous) => T)) => void;

export function useControllableState<T>(
  options: ControllableOptions<T> & { finalValue: T },
): [T, StateSetter<T>];
export function useControllableState<T>(options: ControllableOptions<T>): [T | undefined, StateSetter<T, T | undefined>];
export function useControllableState<T>(options: ControllableOptions<T>): [T | undefined, StateSetter<T, T | undefined>] {
  const { value, defaultValue, finalValue, onChange } = options;
  const [inner, setInner] = useState(() =>
    value !== undefined ? value : defaultValue !== undefined ? defaultValue : finalValue,
  );
  const controlled = value !== undefined;
  // Keep the last controlled value available if the owner releases control.
  if (controlled && !Object.is(inner, value)) setInner(() => value);

  const current = controlled ? value : inner;
  const latest = useLatest({ current, controlled, onChange });
  const set = useCallback<StateSetter<T, T | undefined>>((next) => {
    const state = latest.current;
    const resolved = typeof next === 'function'
      ? (next as (previous: T | undefined) => T)(state.current)
      : next;
    if (Object.is(resolved, state.current)) return;
    if (!state.controlled) {
      state.current = resolved;
      setInner(() => resolved);
    }
    // State updaters can be replayed by React. Notify only from the caller.
    state.onChange?.(resolved);
  }, [latest]);

  return [current, set];
}

// Number helpers for precision-aware stepping and formatting.
export function roundToDigits(value: number, digits: number): number {
  if (!Number.isFinite(value)) return value;
  const places = normalizeDigits(digits);
  const [coefficient, exponent = '0'] = Math.abs(value).toString().split('e');
  const shifted = Number(`${coefficient}e${Number(exponent) + places}`);
  if (!Number.isFinite(shifted)) return value;
  const [rounded, roundedExponent = '0'] = Math.round(shifted).toString().split('e');
  const result = Number(`${rounded}e${Number(roundedExponent) - places}`);
  return result && value < 0 ? -result : result;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeDigits(digits: number): number {
  return Number.isFinite(digits) ? clamp(Math.trunc(digits), 0, 100) : 0;
}

export function decimalPlaces(value: number): number {
  const [coefficient, exponent = '0'] = value.toString().split('e');
  return Math.max(0, (coefficient.split('.')[1]?.length ?? 0) - Number(exponent));
}

export function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

export function normalizeRange(min: number, max: number, step: number, fallbackMax: number) {
  const lower = finiteOr(min, 0);
  return {
    min: lower,
    max: Math.max(lower, finiteOr(max, fallbackMax)),
    step: Number.isFinite(step) && step > 0 ? step : 1,
  };
}

export function parseDecimal(raw: string): number | undefined {
  const text = raw.trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(text)) return undefined;
  const number = Number(text.replace(',', '.'));
  return Number.isFinite(number) ? number : undefined;
}

export function formatFixed(value: number, digits: number): string {
  const places = normalizeDigits(digits);
  const rounded = roundToDigits(value, places);
  if (Math.abs(rounded) < 1e21) return rounded.toFixed(places);
  const integer = rounded.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 0 });
  return places ? `${integer}.${'0'.repeat(places)}` : integer;
}

export function formatThousands(integerPart: string): string {
  return integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
