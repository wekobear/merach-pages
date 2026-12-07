import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from 'lucide-react';
import { Button } from './Button';
import { cn, useControllableState, type MerachSize } from './utils';

/* A 4px trigger with a Calendar icon opening a floating 6px month grid with prev/next month and year navigation. */

export interface MerachDatePickerProps {
  /** Controlled value as `YYYY-MM-DD`. An empty string means unset. */
  value?: string;
  /** @default "" */
  defaultValue?: string;
  /** Fired when a day or "今天" is chosen, or when the value is cleared. */
  onChange?: (value: string) => void;
  /** @default "请选择日期" */
  placeholder?: string;
  label?: string;
  /** Shows a clear glyph when a value is set. @default false */
  clearable?: boolean;
  /** Earliest selectable day (`YYYY-MM-DD`); earlier days are disabled. */
  minDate?: string;
  /** Latest selectable day (`YYYY-MM-DD`); later days are disabled. */
  maxDate?: string;
  /** @default "md" */
  size?: MerachSize;
  /** @default false */
  disabled?: boolean;
  /** Applied to the field wrapper. */
  className?: string;
  style?: CSSProperties;
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
const WEEKS = 6;
const DAYS_PER_WEEK = 7;

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'h-9 text-[13px]',
  md: 'h-10 text-[14px]',
  lg: 'h-11 text-[15px]',
};

const ICON_SIZE: Record<MerachSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-[18px] w-[18px]',
};

const GRID_KEY_OFFSETS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

const pad = (value: number) => String(value).padStart(2, '0');
const toKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const addMonths = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth() + amount, 1);
const addDays = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

/** Parses `YYYY-MM-DD` into a local date, rejecting impossible days such as `2024-02-31`. */
function parseDate(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toKey(date) === key ? date : null;
}

const isDateKey = (key: string | undefined): key is string => key !== undefined && parseDate(key) !== null;

const NAV_BUTTON =
  'flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] text-[var(--foreground)] outline-none transition-colors duration-150 hover:bg-[var(--default)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#14C3FF] disabled:pointer-events-none disabled:opacity-40';

export const DatePicker: React.FC<MerachDatePickerProps> = ({
  value: valueProp,
  defaultValue = '',
  onChange,
  placeholder = '请选择日期',
  label,
  clearable = false,
  minDate,
  maxDate,
  size = 'md',
  disabled = false,
  className,
  style,
}) => {
  const [value, setValue] = useControllableState<string>({ value: valueProp, defaultValue, finalValue: '', onChange });
  const [requestedOpen, setOpen] = useState(false);
  const open = requestedOpen && !disabled;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeDay, setActiveDay] = useState<string>();
  const pendingFocus = useRef<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();

  const min = isDateKey(minDate) ? minDate : undefined;
  const max = isDateKey(maxDate) ? maxDate : undefined;
  const selected = isDateKey(value) ? value : undefined;
  const canClear = clearable && !disabled && value !== '';

  const today = toKey(new Date());
  const isDayDisabled = (key: string) => (min !== undefined && key < min) || (max !== undefined && key > max);
  const viewKey = toKey(viewMonth).slice(0, 7);
  const lowerMonth = min?.slice(0, 7);
  const upperMonth = max?.slice(0, 7);
  const canGoPrev = lowerMonth === undefined || viewKey > lowerMonth;
  const canGoNext = upperMonth === undefined || viewKey < upperMonth;
  const clampDay = (key: string) => (min && key < min ? min : max && key > max ? max : key);
  const navigate = (amount: number) => {
    setActiveDay(undefined);
    const month = addMonths(viewMonth, amount);
    setViewMonth(startOfMonth(parseDate(clampDay(toKey(month))) ?? month));
  };
  const canPickToday = !isDayDisabled(today);

  const close = (restoreFocus = false) => {
    pendingFocus.current = null;
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const choose = (key: string) => {
    if (disabled || isDayDisabled(key)) return;
    setValue(key);
    close(true);
  };

  const toggle = () => {
    if (disabled) return;
    if (open) {
      close();
      return;
    }
    // Open on the selected month, or today, kept inside the allowed range.
    const initial = clampDay(selected ?? today);
    setActiveDay(initial);
    pendingFocus.current = initial;
    setViewMonth(startOfMonth(parseDate(initial) ?? new Date()));
    setOpen(true);
  };

  // Dismiss on outside pointer interaction.
  useEffect(() => {
    if (!open) return;
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close();
    };
    doc.addEventListener('pointerdown', onPointer);
    return () => {
      doc.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || pendingFocus.current === null) return;
    const key = pendingFocus.current;
    pendingFocus.current = null;
    const grid = gridRef.current;
    (grid?.querySelector<HTMLButtonElement>(`[data-key="${key}"]:not(:disabled)`)
      ?? grid?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
      ?? grid)?.focus({ preventScroll: true });
  }, [open, activeDay, viewMonth]);

  // Arrow keys move focus between day buttons by date offset.
  const onGridKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const offset = GRID_KEY_OFFSETS[event.key];
    const current = (event.target as HTMLElement).dataset.key;
    const base = current ? parseDate(current) : null;
    if (offset === undefined || !base) return;
    event.preventDefault();
    const next = toKey(addDays(base, offset));
    if (isDayDisabled(next)) return;
    const cell = gridRef.current?.querySelector<HTMLButtonElement>(`[data-key="${next}"]`);
    if (cell) {
      cell.focus();
    } else {
      pendingFocus.current = next;
      setActiveDay(next);
      setViewMonth(startOfMonth(addDays(base, offset)));
    }
  };

  // Monday on or before the first day of the viewed month.
  const first = startOfMonth(viewMonth);
  const gridStart = addDays(first, -((first.getDay() + 6) % 7));
  const days = Array.from({ length: WEEKS * DAYS_PER_WEEK }, (_, index) => addDays(gridStart, index));

  const enabledDays = days.map(toKey).filter((key) => !isDayDisabled(key));
  const tabStop = activeDay && enabledDays.includes(activeDay) ? activeDay
    : [selected, today].find((key) => key !== undefined && enabledDays.includes(key) && key.startsWith(viewKey))
    ?? enabledDays.find((key) => key.startsWith(viewKey)) ?? enabledDays[0];

  return (
    <div className={cn('w-full', className)} style={style}>
      {label && (
        <label htmlFor={`${generatedId}-trigger`} className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
          {label}
        </label>
      )}
      <div
        ref={rootRef}
        className="relative"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open && !event.defaultPrevented && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            close(true);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <div
          className={cn(
            'flex w-full items-center gap-2 rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-3 transition-[border-color,box-shadow] duration-200',
            'hover:border-black/22 dark:hover:border-white/30 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
            disabled && 'cursor-not-allowed opacity-40',
          )}
        >
          <button
            ref={triggerRef}
            id={`${generatedId}-trigger`}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? `${generatedId}-panel` : undefined}
            disabled={disabled}
            onClick={toggle}
            className={cn(
              'flex min-w-0 flex-1 items-center gap-2 text-left tabular-nums outline-none',
              SIZE_CLASSES[size],
              selected ? 'text-[var(--foreground)]' : 'text-[var(--muted)]',
            )}
          >
            <Calendar className={ICON_SIZE[size]} aria-hidden />
            <span className="truncate">{selected || placeholder}</span>
          </button>
          {canClear && (
            <button
              type="button"
              aria-label="清空日期"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setValue('');
                triggerRef.current?.focus();
              }}
              className="hero-pressable flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--default)] text-[var(--muted)] hover:bg-[var(--default-hover)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        {open && (
          <div
            id={`${generatedId}-panel`}
            role="dialog"
            aria-label="选择日期"
            // Keep focus inside the panel so clicking a day does not blur-close it.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute left-0 top-[calc(100%+6px)] z-40 w-[264px] rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] p-2 shadow-[var(--merach-shadow-card-hover)]"
          >
            <div className="mb-1 flex items-center justify-between px-1 py-1">
              <div className="flex items-center gap-0.5">
                <button type="button" aria-label="上一年" disabled={!canGoPrev} onClick={() => navigate(-12)} className={NAV_BUTTON}>
                  <ChevronsLeft className="h-4 w-4" />
                </button>
                <button type="button" aria-label="上个月" disabled={!canGoPrev} onClick={() => navigate(-1)} className={NAV_BUTTON}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
              <span aria-live="polite" className="text-[13px] font-medium tabular-nums text-[var(--foreground)]">
                {viewMonth.getFullYear()}年 {viewMonth.getMonth() + 1}月
              </span>
              <div className="flex items-center gap-0.5">
                <button type="button" aria-label="下个月" disabled={!canGoNext} onClick={() => navigate(1)} className={NAV_BUTTON}>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button type="button" aria-label="下一年" disabled={!canGoNext} onClick={() => navigate(12)} className={NAV_BUTTON}>
                  <ChevronsRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div ref={gridRef} role="grid" tabIndex={tabStop ? undefined : -1} aria-label={`${viewMonth.getFullYear()}年${viewMonth.getMonth() + 1}月`} onKeyDown={onGridKeyDown}>
              <div role="row" className="grid grid-cols-7">
                {WEEKDAYS.map((weekday) => (
                  <div key={weekday} role="columnheader" className="flex h-7 items-center justify-center text-[12px] text-[var(--muted)]">
                    {weekday}
                  </div>
                ))}
              </div>
              {Array.from({ length: WEEKS }, (_, week) => (
                <div key={week} role="row" className="grid grid-cols-7">
                  {days.slice(week * DAYS_PER_WEEK, week * DAYS_PER_WEEK + DAYS_PER_WEEK).map((day) => {
                    const key = toKey(day);
                    const isSelected = key === selected;
                    const isToday = key === today;
                    const dayDisabled = isDayDisabled(key);
                    const inMonth = day.getMonth() === viewMonth.getMonth();
                    return (
                      <div key={key} role="gridcell" aria-selected={isSelected} aria-current={isToday ? 'date' : undefined} className="flex justify-center py-0.5">
                        <button
                          type="button"
                          data-key={key}
                          disabled={dayDisabled}
                          tabIndex={key === tabStop ? 0 : -1}
                          onFocus={() => setActiveDay(key)}
                          aria-label={key}
                          onClick={() => choose(key)}
                          className={cn(
                            'relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] text-[13px] tabular-nums outline-none transition-colors duration-150',
                            'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#14C3FF]',
                            isSelected
                              ? 'bg-black text-white hover:opacity-[0.88] dark:bg-white dark:text-black'
                              : cn('hover:bg-[var(--default)]', inMonth ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'),
                            // Today: Star River Blue ring plus a dot underneath the day number.
                            isToday && !isSelected && 'ring-1 ring-inset ring-[#14C3FF]',
                            dayDisabled && 'pointer-events-none opacity-40',
                          )}
                        >
                          {day.getDate()}
                          {isToday && <span aria-hidden className="absolute bottom-1 h-1 w-1 rounded-full bg-[#14C3FF]" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-end border-t border-[var(--separator)] pt-2">
              <Button size="sm" variant="ghost" disabled={!canPickToday} onClick={() => choose(today)}>
                今天
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

DatePicker.displayName = 'Merach.DatePicker';
