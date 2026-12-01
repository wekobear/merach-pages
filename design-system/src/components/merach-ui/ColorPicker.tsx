import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Check, Pipette } from 'lucide-react';
import { cn, MERACH, useControllableState } from './utils';

/* A 4px swatch trigger opening a floating 6px panel with Merach VI presets, a native color input and a validated HEX field. */

export interface MerachColorPickerProps {
  /** Controlled value as `#RRGGBB` (uppercase). */
  value?: string;
  /** @default "#14C3FF" */
  defaultValue?: string;
  /** Fired with an uppercase `#RRGGBB` string on every committed change. */
  onChange?: (value: string) => void;
  /** Preset swatches listed in the panel. @default Merach VI palette */
  presets?: string[];
  /** Shows the HEX code next to the chip on the trigger. @default true */
  showText?: boolean;
  label?: string;
  /** @default false */
  disabled?: boolean;
  /** Applied to the field wrapper. */
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_PRESETS: string[] = [
  MERACH.black,
  MERACH.midnight,
  MERACH.starRiver,
  MERACH.starRiverText,
  MERACH.power,
  MERACH.warm,
  MERACH.speed,
  MERACH.calm,
  MERACH.error,
  MERACH.grayText,
  MERACH.grayWarm,
  MERACH.paper,
];

const HEX_PATTERN = /^(?:[\da-f]{3}|[\da-f]{6})$/i;

/** Accepts `RGB` / `RRGGBB` with or without `#` and returns an uppercase `#RRGGBB`, or null when invalid. */
function normalizeHex(raw: string): string | null {
  const text = raw.trim().replace(/^#/, '');
  if (!HEX_PATTERN.test(text)) return null;
  const full = text.length === 3 ? text.split('').map((char) => char + char).join('') : text;
  return `#${full.toUpperCase()}`;
}

/** Choose the higher-contrast foreground according to relative luminance. */
const hasHigherWhiteContrast = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const srgb = parseInt(hex.slice(index, index + 2), 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < Math.sqrt(1.05 * 0.05) - 0.05;
};

export const ColorPicker: React.FC<MerachColorPickerProps> = ({
  value: valueProp,
  defaultValue = MERACH.starRiver,
  onChange,
  presets = DEFAULT_PRESETS,
  showText = true,
  label,
  disabled = false,
  className,
  style,
}) => {
  const [value, setValue] = useControllableState<string>({ value: valueProp, defaultValue, finalValue: MERACH.starRiver, onChange });
  const [requestedOpen, setOpen] = useState(false);
  const open = requestedOpen && !disabled;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  // Text being typed; null means the field mirrors the committed value.
  const [draft, setDraft] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();

  const colors = [...new Set(presets.map(normalizeHex).filter((hex): hex is string => hex !== null))];
  const safe = normalizeHex(value) ?? MERACH.starRiver;
  const text = draft ?? safe;
  const invalid = draft !== null && normalizeHex(draft) === null;

  const close = (restoreFocus = false) => {
    setOpen(false);
    setDraft(null);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const commit = (hex: string) => {
    setValue(hex);
    setDraft(null);
  };

  const toggle = () => {
    if (disabled) return;
    if (open) {
      close();
      return;
    }
    setDraft(null);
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

  const onTextKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.defaultPrevented) return;
    event.preventDefault();
    const hex = normalizeHex(text);
    if (hex) commit(hex);
    else setDraft(null);
  };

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
            aria-label={showText ? undefined : `选择颜色，当前 ${safe}`}
            disabled={disabled}
            onClick={toggle}
            className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-[14px] tabular-nums text-[var(--foreground)] outline-none"
          >
            <span
              aria-hidden
              className="h-[18px] w-[18px] shrink-0 rounded-[4px] border border-black/10 dark:border-white/20"
              style={{ backgroundColor: safe }}
            />
            {showText && <span className="truncate">{safe}</span>}
          </button>
        </div>
        {open && (
          <div
            id={`${generatedId}-panel`}
            role="dialog"
            aria-label="选择颜色"
            // Keep focus inside the panel so clicking a swatch does not blur-close it.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute left-0 top-[calc(100%+6px)] z-40 w-64 rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] p-3 shadow-[var(--merach-shadow-card-hover)]"
          >
            <div
              role="radiogroup"
              aria-label="预设颜色"
              className="grid grid-cols-6 gap-2"
              onKeyDown={(event) => {
                const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
                if (!direction || event.defaultPrevented) return;
                const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
                const index = buttons.indexOf(event.target as HTMLButtonElement);
                if (index < 0) return;
                event.preventDefault();
                const next = (index + direction + colors.length) % colors.length;
                buttons[next]?.focus();
                commit(colors[next]);
              }}
            >
              {colors.map((hex, index) => {
                const active = hex === safe;
                return (
                  <button
                    key={`${hex}-${index}`}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active || (index === 0 && !colors.includes(safe)) ? 0 : -1}
                    aria-label={hex}
                    title={hex}
                    onClick={() => commit(hex)}
                    style={{ backgroundColor: hex }}
                    className={cn(
                      'flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] outline-none transition-[box-shadow,transform] duration-150 ease-out active:scale-95',
                      'hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
                      active && 'ring-2 ring-[#14C3FF] ring-offset-2 ring-offset-[var(--overlay)]',
                    )}
                  >
                    {active && <Check className={cn('h-4 w-4', hasHigherWhiteContrast(hex) ? 'text-white' : 'text-black')} strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-[var(--separator)] pt-3">
              <label
                title="自定义颜色"
                className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-[4px] border border-[var(--merach-gray-3)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#14C3FF]"
                style={{ background: 'conic-gradient(#ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)' }}
              >
                <Pipette className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]" aria-hidden />
                <input
                  type="color"
                  value={safe.toLowerCase()}
                  disabled={disabled}
                  aria-label="自定义颜色"
                  onChange={(event) => commit(normalizeHex(event.target.value) ?? safe)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
              </label>
              <input
                type="text"
                value={text}
                spellCheck={false}
                aria-invalid={invalid || undefined}
                aria-label="HEX 颜色值"
                onChange={(event) => {
                  setDraft(event.target.value);
                  const hex = normalizeHex(event.target.value);
                  if (hex) setValue(hex);
                }}
                onBlur={() => setDraft(null)}
                onKeyDown={onTextKeyDown}
                className={cn(
                  'h-8 w-full min-w-0 rounded-[4px] border bg-[var(--surface)] px-2 text-[13px] tabular-nums uppercase text-[var(--foreground)] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[var(--muted)]',
                  invalid
                    ? 'border-[#D32F2F] ring-2 ring-[#D32F2F]/20'
                    : 'border-[var(--merach-gray-3)] hover:border-black/22 dark:hover:border-white/30 focus:border-[#14C3FF] focus:ring-2 focus:ring-[#14C3FF]/20',
                )}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

ColorPicker.displayName = 'Merach.ColorPicker';
