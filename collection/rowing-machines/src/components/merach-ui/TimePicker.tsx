import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Clock, X } from 'lucide-react';
import { Button } from './Button';
import { cn, useControllableState, type MerachSize } from './utils';

/* A 4px trigger with a Clock icon opening a floating 6px panel of scrollable Hour / Minute / Second columns. */

export interface MerachTimePickerProps {
  /** Controlled value as `HH:mm` (or `HH:mm:ss` with `showSeconds`). An empty string means unset. */
  value?: string;
  /** @default "" */
  defaultValue?: string;
  /** Fired when "此刻" or "确定" commits a time, or when the value is cleared. */
  onChange?: (value: string) => void;
  /** Renders a Second column and emits `HH:mm:ss`. @default false */
  showSeconds?: boolean;
  /** Interval between the options listed in the Minute column. @default 1 */
  minuteStep?: number;
  /** @default "请选择时间" */
  placeholder?: string;
  label?: string;
  /** Shows a clear glyph when a value is set. @default false */
  clearable?: boolean;
  /** @default "md" */
  size?: MerachSize;
  /** @default false */
  disabled?: boolean;
  /** Applied to the field wrapper. */
  className?: string;
  style?: CSSProperties;
}

interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const SECONDS = Array.from({ length: 60 }, (_, i) => i);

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

const pad = (value: number) => String(value).padStart(2, '0');

function parseTime(value: string): TimeParts | null {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] ? Number(match[3]) : 0;
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
}

const formatTime = (parts: TimeParts, showSeconds: boolean) =>
  `${pad(parts.hour)}:${pad(parts.minute)}${showSeconds ? `:${pad(parts.second)}` : ''}`;

const nowParts = (): TimeParts => {
  const now = new Date();
  return { hour: now.getHours(), minute: now.getMinutes(), second: now.getSeconds() };
};

const COLUMN_KEYS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, Home: 0, End: Number.MAX_SAFE_INTEGER };

interface TimeColumnProps {
  label: string;
  options: number[];
  selected: number;
  open: boolean;
  onSelect: (value: number) => void;
}

/** Scrollable listbox; arrow keys move the draft selection without committing it. */
function TimeColumn({ label, options, selected, open, onSelect }: TimeColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  // Keep the selected option centered when the panel opens or the selection changes.
  useEffect(() => {
    const list = listRef.current;
    const element = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!open || !list || !element) return;
    list.scrollTop += element.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - element.clientHeight) / 2;
  }, [open, selected, options]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const key = COLUMN_KEYS[event.key];
    if (key === undefined) return;
    event.preventDefault();
    const index = options.indexOf(selected);
    const next = key === 0 ? 0 : key === Number.MAX_SAFE_INTEGER ? options.length - 1 : index + key;
    const value = options[Math.min(options.length - 1, Math.max(0, next))];
    if (value !== undefined) onSelect(value);
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      aria-activedescendant={options.includes(selected) ? `${id}-${selected}` : undefined}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="h-56 w-16 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#14C3FF]"
    >
      {options.map((option) => (
        <div
          key={option}
          id={`${id}-${option}`}
          role="option"
          aria-selected={option === selected}
          onClick={() => {
            listRef.current?.focus({ preventScroll: true });
            onSelect(option);
          }}
          className={cn(
            'flex h-7 cursor-pointer items-center justify-center rounded-[4px] text-[13px] tabular-nums transition-colors duration-150',
            option === selected
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'text-[var(--foreground)] hover:bg-[var(--default)]',
          )}
        >
          {pad(option)}
        </div>
      ))}
    </div>
  );
}

export const TimePicker: React.FC<MerachTimePickerProps> = ({
  value: valueProp,
  defaultValue = '',
  onChange,
  showSeconds = false,
  minuteStep = 1,
  placeholder = '请选择时间',
  label,
  clearable = false,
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
  const [draft, setDraft] = useState<TimeParts>(nowParts);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();

  const step = Number.isInteger(minuteStep) && minuteStep > 0 ? minuteStep : 1;
  const minutes = useMemo(() => Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step), [step]);
  const parsed = parseTime(value);
  const display = parsed ? formatTime(parsed, showSeconds) : '';
  const canClear = clearable && !disabled && value !== '';

  const close = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const commit = (next: TimeParts) => {
    setValue(formatTime(next, showSeconds));
    close(true);
  };

  const toggle = () => {
    if (disabled) return;
    if (open) {
      close();
      return;
    }
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (open) setDraft(parseTime(value) ?? nowParts());
  }, [open, value]);

  // Move focus onto the first column so arrow keys and Tab work immediately.
  useLayoutEffect(() => {
    if (open) rootRef.current?.querySelector<HTMLElement>('[role="listbox"]')?.focus();
  }, [open]);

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
              display ? 'text-[var(--foreground)]' : 'text-[var(--muted)]',
            )}
          >
            <Clock className={ICON_SIZE[size]} aria-hidden />
            <span className="truncate">{display || placeholder}</span>
          </button>
          {canClear && (
            <button
              type="button"
              aria-label="清空时间"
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
            aria-label="选择时间"
            // Keep focus inside the panel so clicking an option does not blur-close it.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute left-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] shadow-[var(--merach-shadow-card-hover)]"
          >
            <div className="flex divide-x divide-[var(--separator)]">
              <TimeColumn
                label="小时"
                options={HOURS}
                selected={draft.hour}
                open={open}
                onSelect={(hour) => setDraft((previous) => ({ ...previous, hour }))}
              />
              <TimeColumn
                label="分钟"
                options={minutes}
                selected={draft.minute}
                open={open}
                onSelect={(minute) => setDraft((previous) => ({ ...previous, minute }))}
              />
              {showSeconds && (
                <TimeColumn
                  label="秒"
                  options={SECONDS}
                  selected={draft.second}
                  open={open}
                  onSelect={(second) => setDraft((previous) => ({ ...previous, second }))}
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[var(--separator)] p-2">
              <Button size="sm" variant="ghost" onClick={() => commit(nowParts())}>
                此刻
              </Button>
              <Button size="sm" onClick={() => commit(draft)}>
                确定
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

TimePicker.displayName = 'Merach.TimePicker';
