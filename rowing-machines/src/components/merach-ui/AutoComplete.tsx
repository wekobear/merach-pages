import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { cn, useControllableState, type MerachSize } from './utils';

/* Searchable text input with a keyboard-navigable dropdown panel (6px) and matched-substring highlighting. */

export interface MerachAutoCompleteOption {
  value: string;
  /** @default value */
  label?: string;
  /** Secondary line rendered under the label. */
  description?: string;
  /** @default false */
  disabled?: boolean;
}

export type MerachAutoCompleteShape = 'default' | 'pill';
export type MerachAutoCompleteFilter = (input: string, option: MerachAutoCompleteOption) => boolean;

export interface MerachAutoCompleteProps {
  /** String entries are treated as `{ value }`. */
  options: Array<string | MerachAutoCompleteOption>;
  value?: string;
  /** @default "" */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fired when an option is chosen from the dropdown. */
  onSelect?: (value: string, option: MerachAutoCompleteOption) => void;
  /**
   * `true` filters by case-insensitive substring match on label/value; a function decides per option.
   * @default true
   */
  filterOption?: boolean | MerachAutoCompleteFilter;
  /** @default "请输入" */
  placeholder?: string;
  label?: string;
  /** @default "无匹配结果" */
  emptyText?: string;
  /** @default "md" */
  size?: MerachSize;
  /**
   * `default` = 4px field; `pill` = 200px capsule on the warm gray-1 surface.
   * @default "default"
   */
  shape?: MerachAutoCompleteShape;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  clearable?: boolean;
  className?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'h-9 text-[13px]',
  md: 'h-10 text-[14px]',
  lg: 'h-11 text-[15px]',
};

function normalize(option: string | MerachAutoCompleteOption): MerachAutoCompleteOption {
  return typeof option === 'string' ? { value: option } : option;
}

function matches(input: string, option: MerachAutoCompleteOption, filter: boolean | MerachAutoCompleteFilter): boolean {
  if (filter === false) return true;
  if (filter === true) {
    const haystack = `${option.label ?? option.value} ${option.value}`.toLowerCase();
    return haystack.includes(input.toLowerCase());
  }
  return filter(input, option);
}

/** Wraps the first case-insensitive occurrence of `query` in a highlighted span. */
function highlight(text: string, query: string, active: boolean): ReactNode {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className={cn('font-semibold dark:text-[#14C3FF]', active ? 'text-[#006B99]' : 'text-[#0077A8]')}>{text.slice(index, index + query.length)}</span>
      {text.slice(index + query.length)}
    </>
  );
}

export const AutoComplete: React.FC<MerachAutoCompleteProps> = ({
  options,
  value: valueProp,
  defaultValue = '',
  onChange,
  onSelect,
  filterOption = true,
  placeholder = '请输入',
  label,
  emptyText = '无匹配结果',
  size = 'md',
  shape = 'default',
  disabled = false,
  clearable = false,
  className,
  style,
}) => {
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue,
    finalValue: '',
    onChange,
  });
  const [requestedOpen, setOpen] = useState(false);
  const open = requestedOpen && !disabled;
  const [activeValue, setActiveValue] = useState<string>();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const inputId = `${generatedId}-input`;
  const listId = `${generatedId}-list`;
  const optionId = (index: number) => `${generatedId}-option-${index}`;

  const normalized = useMemo(() => options.map(normalize), [options]);
  const query = value.trim();
  const filtered = useMemo(
    () => normalized.filter((option) => matches(query, option, filterOption)),
    [normalized, query, filterOption],
  );
  const activeIndex = filtered.findIndex((option) => !option.disabled && option.value === activeValue);
  const canClear = clearable && !disabled && value.length > 0;

  useEffect(() => {
    if (!open) return;
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    doc.addEventListener('pointerdown', onPointerDown);
    return () => doc.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    rootRef.current?.ownerDocument.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const openList = () => {
    setOpen(true);
    setActiveValue(undefined);
  };

  const select = (option: MerachAutoCompleteOption) => {
    if (disabled || option.disabled) return;
    setValue(option.value);
    onSelect?.(option.value, option);
    inputRef.current?.focus();
    setOpen(false);
    setActiveValue(undefined);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const enabled = filtered
        .map((option, index) => (option.disabled ? -1 : index))
        .filter((index) => index >= 0);
      if (enabled.length === 0) return;
      setOpen(true);
      const position = enabled.indexOf(activeIndex);
      const next =
        event.key === 'ArrowDown'
          ? (position + 1) % enabled.length
          : position <= 0
            ? enabled.length - 1
            : position - 1;
      setActiveValue(filtered[enabled[next]].value);
    } else if (event.key === 'Enter') {
      if (!open) return;
      event.preventDefault();
      const option = filtered[activeIndex] ?? filtered.find((item) => !item.disabled);
      if (option) select(option);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      setActiveValue(undefined);
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn('relative w-full', className)}
      style={style}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
          {label}
        </label>
      )}
      <div
        className={cn(
          'flex w-full items-center gap-2 border transition-[border-color,box-shadow] duration-200',
          shape === 'pill'
            ? 'rounded-[200px] bg-[var(--merach-gray-1)] px-4'
            : 'rounded-[4px] bg-[var(--surface)] px-3',
          shape === 'pill'
            ? 'border-transparent focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20'
            : 'border-[var(--merach-gray-3)] hover:border-black/22 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20 dark:hover:border-white/30',
          open && 'border-[#14C3FF] ring-2 ring-[#14C3FF]/20',
          disabled && 'cursor-not-allowed opacity-40',
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-label={label ? undefined : placeholder}
          aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          onChange={(e) => {
            setValue(e.target.value);
            openList();
          }}
          onFocus={openList}
          onKeyDown={onKeyDown}
          className={cn(
            'w-full min-w-0 flex-1 bg-transparent text-[var(--foreground)] outline-none',
            'placeholder:text-[var(--muted)]',
            SIZE_CLASSES[size],
          )}
        />
        {canClear ? (
          <button
            type="button"
            aria-label="清空输入"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setValue('');
              openList();
              inputRef.current?.focus();
            }}
            className="hero-pressable flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-black/8 hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)] dark:hover:bg-white/12"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            tabIndex={-1}
            aria-label="展开选项"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              inputRef.current?.focus();
              if (open) setOpen(false);
              else openList();
            }}
            className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)] disabled:cursor-not-allowed"
          >
            <ChevronDown className={cn('h-4 w-4 transition-transform duration-200 ease-out', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label ?? '选项'}
          className="absolute left-0 top-full z-40 mt-1.5 max-h-60 w-full overflow-y-auto rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] py-1 shadow-[var(--merach-shadow-card-hover)]"
        >
          {filtered.length === 0 ? (
            <li className="cursor-default px-3 py-6 text-center text-[13px] text-[var(--muted)]" role="presentation">
              {emptyText}
            </li>
          ) : (
            filtered.map((option, index) => {
              const active = index === activeIndex;
              return (
                <li
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={active}
                  aria-disabled={option.disabled || undefined}
                  onMouseEnter={() => !option.disabled && setActiveValue(option.value)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => select(option)}
                  className={cn(
                    'mx-1 cursor-pointer rounded-[4px] px-3 py-2 text-[14px] text-[var(--foreground)] transition-colors duration-150',
                    active && 'bg-[var(--default)]',
                    option.disabled && 'cursor-not-allowed opacity-40',
                  )}
                >
                  <div className="truncate">{highlight(option.label ?? option.value, query, active)}</div>
                  {option.description && (
                    <div className="mt-0.5 truncate text-[12px] text-[var(--muted)]">{option.description}</div>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};

AutoComplete.displayName = 'Merach.AutoComplete';
