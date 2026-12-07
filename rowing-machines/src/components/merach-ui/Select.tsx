import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { cn, clamp, useControllableState, type MerachSize } from './utils';

/* Homepage select with a 4px trigger, a 6px listbox panel, single or multiple selection and optional search. */

export type MerachSelectStatus = 'default' | 'error' | 'success';

export interface MerachSelectOption {
  value: string;
  label: ReactNode;
  /** Secondary line rendered under the label. */
  description?: string;
  /** @default false */
  disabled?: boolean;
}

export interface MerachSelectProps {
  options: MerachSelectOption[];
  /** Controlled selection: a string, or an array in multiple mode. */
  value?: string | string[];
  /** @default "" in single mode, [] in multiple mode */
  defaultValue?: string | string[];
  /** Receives the selected value; arrays in multiple mode. */
  onChange?: (value: string | string[]) => void;
  /** @default false */
  multiple?: boolean;
  /** Renders a filter input inside the panel. @default false */
  searchable?: boolean;
  /** Shows a clear glyph when a value is present. @default false */
  clearable?: boolean;
  /** @default "请选择" */
  placeholder?: string;
  label?: string;
  helperText?: string;
  /** @default "default" */
  status?: MerachSelectStatus;
  /** @default "md" */
  size?: MerachSize;
  /** @default false */
  disabled?: boolean;
  /** @default "无匹配选项" */
  emptyText?: string;
  className?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'min-h-9 gap-2 px-2.5 text-[13px]',
  md: 'min-h-10 gap-2 px-3 text-[14px]',
  lg: 'min-h-11 gap-2 px-3.5 text-[15px]',
};

const ICON_SIZE: Record<MerachSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-[18px] w-[18px]',
};

const STATUS_RING = {
  default: 'border-[var(--merach-gray-3)] hover:border-black/22 dark:hover:border-white/30 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
  error: 'border-[#D32F2F] focus-within:border-[#D32F2F] focus-within:ring-2 focus-within:ring-[#D32F2F]/20 dark:border-[#FF7049] dark:focus-within:ring-[#FF7049]/25',
  success: 'border-[#08D994] focus-within:border-[#08D994] focus-within:ring-2 focus-within:ring-[#08D994]/25',
} as const;

const GAP = 6;
const VIEWPORT_MARGIN = 8;

const matches = (option: MerachSelectOption, query: string) =>
  `${option.value} ${typeof option.label === 'string' ? option.label : ''} ${option.description ?? ''}`.toLowerCase().includes(query);

export const Select: React.FC<MerachSelectProps> = ({
  options,
  value: valueProp,
  defaultValue,
  onChange,
  multiple = false,
  searchable = false,
  clearable = false,
  placeholder = '请选择',
  label,
  helperText,
  status = 'default',
  size = 'md',
  disabled = false,
  emptyText = '无匹配选项',
  className,
  style,
}) => {
  const [value, setValue] = useControllableState<string | string[]>({
    value: valueProp,
    defaultValue,
    finalValue: multiple ? [] : '',
    onChange,
  });
  const [requestedOpen, setOpen] = useState(false);
  const open = requestedOpen && !disabled;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<number | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const generatedId = useId();
  const listId = `${generatedId}-list`;

  const asKeys = (current: string | string[] | undefined) =>
    Array.isArray(current) ? current : current ? [current] : [];
  const selectedKeys = multiple ? asKeys(value) : asKeys(value).slice(0, 1);
  const queryText = query.trim().toLowerCase();
  const visible = queryText ? options.filter((option) => matches(option, queryText)) : options;

  const close = (restoreFocus = false) => {
    setOpen(false);
    setActive(null);
    setQuery('');
    if (restoreFocus) triggerRef.current?.focus();
  };

  const commit = (keys: string[]) => setValue(multiple ? keys : keys[0] ?? '');

  const choose = (option: MerachSelectOption) => {
    if (option.disabled) return;
    if (!multiple) {
      commit([option.value]);
      close(true);
      return;
    }
    commit(selectedKeys.includes(option.value) ? selectedKeys.filter((key) => key !== option.value) : [...selectedKeys, option.value]);
    if (searchRef.current) {
      setActive(null);
      searchRef.current.focus();
    }
  };

  useLayoutEffect(() => {
    if (!open) return;
    (active === null ? searchRef.current ?? panelRef.current : optionRefs.current[active])?.focus();
  }, [open, active]);

  // Keep the panel below the trigger, flipping above and clamping to the viewport when needed.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    if (!open || !root || !panel) return;
    const position = () => {
      const anchor = root.getBoundingClientRect();
      const viewport = root.ownerDocument.documentElement;
      const width = panel.offsetWidth;
      const spaceBelow = viewport.clientHeight - anchor.bottom - GAP - VIEWPORT_MARGIN;
      const spaceAbove = anchor.top - GAP - VIEWPORT_MARGIN;
      const flip = spaceBelow < 160 && spaceAbove > spaceBelow;
      panel.dataset.side = flip ? 'top' : 'bottom';
      panel.style.maxHeight = `${Math.max(160, Math.min(360, flip ? spaceAbove : spaceBelow))}px`;
      panel.style.left = `${clamp(anchor.left, VIEWPORT_MARGIN, viewport.clientWidth - width - VIEWPORT_MARGIN) - anchor.left}px`;
      panel.style.right = 'auto';
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    const view = root.ownerDocument.defaultView;
    view?.addEventListener('resize', position);
    view?.addEventListener('scroll', position, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      view?.removeEventListener('resize', position);
      view?.removeEventListener('scroll', position, true);
    };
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

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open && !event.defaultPrevented && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (disabled || event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (!open) {
      if (event.target !== triggerRef.current) return;
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
        setActive(null);
      }
      return;
    }
    if (event.target instanceof Element && event.target.closest('button, [type=checkbox]')) return;
    const enabled = visible.map((option, index) => (option.disabled ? null : index)).filter((i): i is number => i !== null);
    const position = enabled.indexOf(active ?? -1);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const offset = event.key === 'ArrowDown' ? 1 : -1;
      const next = position < 0 && offset < 0 ? enabled.length - 1 : (position + offset + enabled.length) % enabled.length;
      setActive(enabled[next] ?? null);
    } else if ((event.key === 'Enter' || (event.key === ' ' && event.target !== searchRef.current)) && active !== null) {
      event.preventDefault();
      const option = visible[active];
      if (option) choose(option);
    }
  };

  const hasValue = selectedKeys.length > 0;
  const showClear = clearable && !disabled && hasValue;
  const byValue = new Map(options.map((option) => [option.value, option]));
  const helperId = `${generatedId}-helper`;
  const describedBy = [helperText && helperId].filter(Boolean).join(' ') || undefined;
  const helperTone =
    status === 'error'
      ? 'text-[#B93812] dark:text-[#FF7049]'
      : status === 'success'
        ? 'text-[#066A50] dark:text-[#08D994]'
        : 'text-[var(--muted)]';

  return (
    <div className={cn('w-full', className)} style={style}>
      {label && (
        <div id={`${generatedId}-label`} className="mb-1.5 text-[13px] font-medium text-[var(--foreground)]">
          {label}
        </div>
      )}
      <div
        ref={rootRef}
        className="relative"
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <div
          ref={triggerRef}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listId : undefined}
          aria-label={label ? undefined : placeholder}
          aria-labelledby={label ? `${generatedId}-label` : undefined}
          aria-describedby={describedBy}
          aria-invalid={status === 'error' || undefined}
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (disabled) return;
            if (open) close();
            else { setOpen(true); setActive(null); setQuery(''); }
          }}
          className={cn(
            'flex w-full cursor-pointer items-center border transition-[border-color,box-shadow,background-color] duration-200',
            'rounded-[4px] bg-[var(--surface)]',
            STATUS_RING[status],
            SIZE_CLASSES[size],
            disabled && 'cursor-not-allowed opacity-40',
          )}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {hasValue ? (
              multiple ? (
                selectedKeys.map((key) => {
                  const chip = byValue.get(key);
                  return (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--default)] py-0.5 pl-2 pr-0.5 text-[12px] font-medium text-[var(--default-foreground)]"
                    >
                      {chip?.label ?? key}
                      <button
                        type="button"
                        disabled={disabled}
                        aria-label={`移除 ${typeof chip?.label === 'string' ? chip.label : key}`}
                        onPointerDown={(event) => event.preventDefault()}
                        onClick={(event) => {
                          event.stopPropagation();
                          triggerRef.current?.focus();
                          commit(selectedKeys.filter((k) => k !== key));
                        }}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--default-hover)] focus-visible:outline-2 focus-visible:outline-[#14C3FF]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })
              ) : (
                <span className="truncate text-[var(--foreground)]">{byValue.get(selectedKeys[0])?.label ?? selectedKeys[0]}</span>
              )
            ) : (
              <span className="truncate text-[var(--muted)]">{placeholder}</span>
            )}
          </div>
          {showClear && (
            <button
              type="button"
              aria-label="清除选择"
              onPointerDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                triggerRef.current?.focus();
                commit([]);
              }}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#14C3FF]"
            >
              <X className={ICON_SIZE[size]} />
            </button>
          )}
          <ChevronDown
            aria-hidden
            className={cn('shrink-0 text-[var(--muted)] transition-transform duration-200 ease-out', ICON_SIZE[size], open && 'rotate-180')}
          />
        </div>

        <div
          ref={panelRef}
          hidden={!open}
          tabIndex={-1}
          data-side="bottom"
          className={cn(
            'absolute left-0 top-[calc(100%+6px)] z-40 flex min-w-full flex-col overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] shadow-[var(--merach-shadow-card-hover)]',
            'data-[side=top]:top-auto data-[side=top]:bottom-[calc(100%+6px)]',
          )}
        >
          {searchable && (
            <div className="flex items-center gap-2 border-b border-[var(--separator)] px-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden />
              <input
                ref={searchRef}
                type="text"
                role="searchbox"
                aria-label="搜索选项"
                aria-controls={listId}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(null);
                }}
                placeholder="搜索"
                className="h-10 w-full bg-transparent text-[14px] text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
              />
            </div>
          )}
          <div
            id={listId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            aria-label={label ? undefined : placeholder}
            aria-labelledby={label ? `${generatedId}-label` : undefined}
            className="overflow-y-auto p-1"
          >
            {visible.length === 0 ? (
              <div className="px-3 py-6 text-center text-[13px] text-[var(--muted)]">{emptyText}</div>
            ) : (
              visible.map((option, index) => {
                const selected = selectedKeys.includes(option.value);
                return (
                  <div
                    key={option.value}
                    ref={(element) => { optionRefs.current[index] = element; }}
                    role="option"
                    tabIndex={-1}
                    aria-selected={selected}
                    aria-disabled={option.disabled || undefined}
                    data-active={active === index || undefined}
                    onFocus={() => setActive(index)}
                    onClick={() => choose(option)}
                    className={cn(
                      'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 text-[14px] outline-none transition-colors duration-150',
                      option.disabled && 'pointer-events-none opacity-40',
                      'text-[var(--foreground)] data-[active]:bg-[var(--default)] hover:bg-[var(--default)]',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{option.label}</div>
                      {option.description && (
                        <div className="truncate text-[12px] text-[var(--muted)]">{option.description}</div>
                      )}
                    </div>
                    {selected && <Check className="h-4 w-4 shrink-0 text-[#0077A8] dark:text-[#14C3FF]" strokeWidth={2.4} aria-hidden />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      {helperText && (
        <div id={helperId} className={cn('mt-1.5 text-[12px] leading-snug', helperTone)}>
          {helperText}
        </div>
      )}
    </div>
  );
};

Select.displayName = 'Merach.Select';
