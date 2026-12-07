import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Interactive month calendar for workout schedules and check-in logs. */

export type MerachCalendarEventTone = 'brand' | 'success' | 'warning' | 'danger';

export interface MerachCalendarEvent {
  /** Day in `YYYY-MM-DD` format. */
  date: string;
  title: string;
  /** @default "brand" */
  tone?: MerachCalendarEventTone;
}

export interface MerachCalendarProps extends MerachCommonProps {
  /** Selected day in `YYYY-MM-DD` format. */
  value?: string;
  /** @default undefined */
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** @default [] */
  events?: MerachCalendarEvent[];
  /** Compact cells with event dots instead of pills. @default false */
  compact?: boolean;
  /** Fired when the viewed month changes; argument is `YYYY-MM`. */
  onMonthChange?: (month: string) => void;
  ariaLabel?: string;
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'] as const;
const MAX_PILLS = 2;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (n: number) => String(n).padStart(2, '0');
const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMonthKey = (d: Date) => toDateKey(d).slice(0, 7);
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Strict `YYYY-MM-DD` parser; returns `undefined` for malformed or impossible dates. */
function parseDateKey(key?: string): Date | undefined {
  const match = key?.match(DATE_RE);
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) || toDateKey(date) !== key ? undefined : date;
}

const DOT: Record<MerachCalendarEventTone, string> = {
  brand: 'bg-[#14C3FF]',
  success: 'bg-[#08D994]',
  warning: 'bg-[#FF7049]',
  danger: 'bg-[#D32F2F]',
};

const PILL: Record<MerachCalendarEventTone, string> = {
  brand: 'bg-[#14C3FF]/12 text-[#006B99] dark:text-[#14C3FF]',
  success: 'bg-[#08D994]/12 text-[#066A50] dark:text-[#08D994]',
  warning: 'bg-[#FF7049]/12 text-[#B93812] dark:text-[#FF7049]',
  danger: 'bg-[#D32F2F]/12 text-[#B71C1C] dark:text-[#FF6B66]',
};

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]';

const ICON_BUTTON = cn(
  'flex h-7 w-7 items-center justify-center rounded-[4px] text-[var(--foreground)] transition-colors duration-150 hover:bg-[var(--merach-gray-1)] dark:hover:bg-white/10',
  FOCUS_RING,
);

const SELECT = cn(
  'h-7 appearance-none rounded-[4px] border border-transparent bg-transparent pl-2 pr-6 text-[13px] font-medium tabular-nums text-[var(--foreground)] hover:border-[var(--merach-gray-3)] focus-visible:border-[#14C3FF]',
  FOCUS_RING,
);

const CHEVRON = 'pointer-events-none absolute top-1/2 right-1.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]';

export const Calendar: React.FC<MerachCalendarProps> = ({
  value: valueProp,
  defaultValue,
  onChange,
  events = [],
  compact = false,
  onMonthChange,
  ariaLabel,
  className,
  style,
}) => {
  const now = new Date();
  const today = toDateKey(now);
  const todayYear = now.getFullYear();

  const [value, setValue] = useControllableState<string>({ value: valueProp, defaultValue, onChange });
  const [viewMonth, setViewMonth] = useState<string>(() => {
    const initial = parseDateKey(value) ?? now;
    return toMonthKey(initial);
  });

  const changeMonth = (month: string) => {
    if (month === viewMonth) return;
    setViewMonth(month);
    onMonthChange?.(month);
  };

  // Follow externally driven selection (controlled `value`) into its month.
  useEffect(() => {
    const selected = parseDateKey(value);
    if (selected) changeMonth(toMonthKey(selected));
  }, [value]);

  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const [focusedDay, setFocusedDay] = useState<string>();
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    const key = pendingFocus.current;
    pendingFocus.current = null;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${key}"]`)?.focus();
  }, [viewMonth, focusedDay]);
  const commit = (key: string) => {
    setValue(key);
    changeMonth(key.slice(0, 7));
  };
  /** Select a day and move keyboard focus onto its cell. */
  const moveFocus = (date: Date) => {
    const key = toDateKey(date);
    commit(key);
    if (key === focusedDay && key.startsWith(viewMonth)) return;
    pendingFocus.current = key;
    setFocusedDay(key);
  };

  const [viewYear, viewMonthIndex] = viewMonth.split('-').map(Number);
  const first = new Date(viewYear, viewMonthIndex - 1, 1);
  const years = useMemo(() => {
    const start = Math.min(todayYear, viewYear) - 10;
    const end = Math.max(todayYear, viewYear) + 10;
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [todayYear, viewYear]);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  // Monday-first, 6 × 7 grid including leading/trailing days of adjacent months.
  const startDay = 1 - ((first.getDay() + 6) % 7);
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => new Date(viewYear, viewMonthIndex - 1, startDay + week * 7 + day)),
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, MerachCalendarEvent[]>();
    for (const event of events) {
      const list = map.get(event.date);
      if (list) list.push(event);
      else map.set(event.date, [event]);
    }
    return map;
  }, [events]);

  const selectedDate = parseDateKey(value);
  const inView = (key: string) => key.startsWith(viewMonth);
  const tabStop = focusedDay && inView(focusedDay) ? focusedDay
    : selectedDate && value !== undefined && inView(value) ? value : inView(today) ? today : toDateKey(first);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const base = parseDateKey((event.target as HTMLElement).dataset.date) ?? parseDateKey(tabStop) ?? first;
    let target: Date | undefined;
    switch (event.key) {
      case 'ArrowLeft': target = addDays(base, -1); break;
      case 'ArrowRight': target = addDays(base, 1); break;
      case 'ArrowUp': target = addDays(base, -7); break;
      case 'ArrowDown': target = addDays(base, 7); break;
      case 'PageUp': target = new Date(viewYear, viewMonthIndex - 2, 1); break;
      case 'PageDown': target = new Date(viewYear, viewMonthIndex, 1); break;
      case 'Home': target = first; break;
      case 'End': target = new Date(viewYear, viewMonthIndex, 0); break;
      default: return;
    }
    event.preventDefault();
    moveFocus(target);
  };

  return (
    <div
      className={cn('rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--surface)]', compact ? 'p-2.5' : 'p-3', className)}
      style={style}
    >
      <div className={cn('flex items-center justify-between', compact ? 'mb-2' : 'mb-3')}>
        <div className="flex items-center gap-0.5">
          <button type="button" aria-label="上个月" onClick={() => changeMonth(toMonthKey(new Date(viewYear, viewMonthIndex - 2, 1)))} className={ICON_BUTTON}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="relative">
            <select aria-label="年" value={viewYear} onChange={(e) => changeMonth(`${e.target.value}-${pad(viewMonthIndex)}`)} className={SELECT}>
              {years.map((year) => <option key={year} value={year}>{year}年</option>)}
            </select>
            <ChevronDown className={CHEVRON} />
          </span>
          <span className="relative">
            <select aria-label="月" value={viewMonthIndex} onChange={(e) => changeMonth(`${viewYear}-${pad(Number(e.target.value))}`)} className={SELECT}>
              {months.map((month) => <option key={month} value={month}>{month}月</option>)}
            </select>
            <ChevronDown className={CHEVRON} />
          </span>
          <button type="button" aria-label="下个月" onClick={() => changeMonth(toMonthKey(new Date(viewYear, viewMonthIndex, 1)))} className={ICON_BUTTON}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => commit(today)}
          className={cn('h-7 rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-2.5 text-[12px] tabular-nums text-[var(--foreground)] transition-colors duration-150 hover:bg-[var(--merach-gray-1)] dark:hover:bg-white/10', FOCUS_RING)}
        >
          今天
        </button>
      </div>

      <div ref={gridRef} role="grid" aria-label={ariaLabel ?? '日历'} onKeyDown={onKeyDown}>
        <div role="row" className="grid grid-cols-7">
          {WEEKDAYS.map((day) => (
            <div key={day} role="columnheader" aria-label={`星期${day}`} className={cn('text-center text-[12px] text-[var(--muted)]', compact ? 'pb-1' : 'pb-2')}>
              {day}
            </div>
          ))}
        </div>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} role="row" className="grid grid-cols-7">
            {week.map((date) => {
              const key = toDateKey(date);
              const dayEvents = eventsByDate.get(key) ?? [];
              const isSelected = key === value;
              const isToday = key === today;
              const inMonth = inView(key);
              return (
                <div
                  key={key}
                  role="gridcell"
                  aria-selected={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  className={cn('border-t border-[var(--separator)] p-0.5', !inMonth && 'bg-[var(--merach-gray-1)]/60 dark:bg-white/[0.02]')}
                >
                  <button
                    type="button"
                    data-date={key}
                    tabIndex={key === tabStop ? 0 : -1}
                    aria-label={dayEvents.length > 0 ? `${key}：${dayEvents.map((event) => event.title).join('、')}` : key}
                    onClick={() => commit(key)}
                    onFocus={() => setFocusedDay(key)}
                    className={cn(
                      'flex w-full flex-col items-center gap-1 rounded-[4px] text-[var(--foreground)] transition-colors duration-150 hover:bg-[var(--merach-gray-1)] dark:hover:bg-white/5',
                      compact ? 'min-h-[44px] pt-1 pb-1' : 'min-h-[80px] pt-1.5',
                      FOCUS_RING,
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] text-[13px] leading-none tabular-nums',
                        !inMonth && 'text-[var(--muted)]',
                        isToday && 'font-semibold',
                        isToday && !isSelected && 'text-[#0077A8] dark:text-[#14C3FF]',
                        isSelected && 'bg-black text-white dark:bg-white dark:text-black',
                      )}
                    >
                      {date.getDate()}
                    </span>
                    {compact ? (
                      dayEvents.length > 0 && (
                        <span className="flex h-1.5 items-center gap-1" aria-hidden>
                          {dayEvents.slice(0, 3).map((event, index) => (
                            <span key={index} className={cn('h-1 w-1 rounded-full', DOT[event.tone ?? 'brand'])} />
                          ))}
                        </span>
                      )
                    ) : (
                      dayEvents.length > 0 && (
                        <span className="flex w-full flex-col gap-0.5">
                          {dayEvents.slice(0, MAX_PILLS).map((event, index) => (
                            <span
                              key={index}
                              title={event.title}
                              className={cn('w-full truncate rounded-[4px] px-1 text-left text-[11px] leading-4 tabular-nums', PILL[event.tone ?? 'brand'])}
                            >
                              {event.title}
                            </span>
                          ))}
                          {dayEvents.length > MAX_PILLS && (
                            <span className="w-full px-1 text-left text-[11px] leading-4 tabular-nums text-[var(--muted)]">
                              +{dayEvents.length - MAX_PILLS}
                            </span>
                          )}
                        </span>
                      )
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

Calendar.displayName = 'Merach.Calendar';
