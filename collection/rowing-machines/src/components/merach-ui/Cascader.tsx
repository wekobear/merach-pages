import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { cn, clamp, useControllableState, type MerachSize } from './utils';

/* Multi-level cascading select with a 4px trigger and a 6px panel that reveals one column per level. */

export interface MerachCascaderOption {
  value: string;
  label: string;
  /** @default false */
  disabled?: boolean;
  /** Nested options; an option without children is a leaf. */
  children?: MerachCascaderOption[];
}

export interface MerachCascaderProps {
  options: MerachCascaderOption[];
  /** Controlled path of selected values, one per level. */
  value?: string[];
  /** @default [] */
  defaultValue?: string[];
  /** Receives the committed path and the matching options. */
  onChange?: (values: string[], selectedOptions: MerachCascaderOption[]) => void;
  /** Text between path labels in the trigger. @default " / " */
  separator?: string;
  /** @default "请选择" */
  placeholder?: string;
  label?: string;
  /** Shows a clear glyph when a path is selected. @default false */
  clearable?: boolean;
  /** Commit every clicked level, not only leaves. @default false */
  changeOnSelect?: boolean;
  /** @default "md" */
  size?: MerachSize;
  /** @default false */
  disabled?: boolean;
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

const GAP = 6;
const VIEWPORT_MARGIN = 8;

interface ActiveCell {
  level: number;
  index: number;
}

const resolvePath = (options: MerachCascaderOption[], keys: string[]) => {
  const result: MerachCascaderOption[] = [];
  let level = options;
  for (const key of keys) {
    const option = level.find((item) => item.value === key);
    if (!option) break;
    result.push(option);
    level = option.children ?? [];
  }
  return result;
};

export const Cascader: React.FC<MerachCascaderProps> = ({
  options,
  value: valueProp,
  defaultValue,
  onChange,
  separator = ' / ',
  placeholder = '请选择',
  label,
  clearable = false,
  changeOnSelect = false,
  size = 'md',
  disabled = false,
  className,
  style,
}) => {
  const [value, setValue] = useControllableState<string[]>({
    value: valueProp,
    defaultValue,
    finalValue: [],
    onChange: (values) => onChange?.(values, resolvePath(options, values)),
  });
  const [requestedOpen, setOpen] = useState(false);
  const open = requestedOpen && !disabled;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const [path, setPath] = useState<string[]>([]);
  const previousControlledPath = useRef(valueProp);
  useEffect(() => {
    const previous = previousControlledPath.current;
    previousControlledPath.current = valueProp;
    if (valueProp && (previous?.length !== valueProp.length || valueProp.some((key, index) => previous[index] !== key))) {
      setPath(valueProp);
    }
  }, [valueProp]);
  const [active, setActive] = useState<ActiveCell | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef(new Map<string, HTMLDivElement>());
  const generatedId = useId();

  // One column per level: the root options plus the children of every option on the active path.
  const columns = [options];
  for (const key of path) {
    const option = columns[columns.length - 1].find((item) => item.value === key);
    if (!option?.children?.length) break;
    columns.push(option.children);
  }

  const selectedOptions = resolvePath(options, value);
  const display = selectedOptions.length === value.length
    ? selectedOptions.map((option) => option.label).join(separator)
    : value.join(separator);

  const close = (restoreFocus = false) => {
    setOpen(false);
    setActive(null);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const focusCell = (cell: ActiveCell | null) => {
    setActive(cell);
    (cell ? cellRefs.current.get(`${cell.level}-${cell.index}`) : panelRef.current)?.focus();
  };

  const pick = (level: number, option: MerachCascaderOption) => {
    if (option.disabled) return;
    const nextPath = [...path.slice(0, level), option.value];
    setPath(nextPath);
    const isLeaf = !option.children?.length;
    if (isLeaf || changeOnSelect) setValue(nextPath);
    if (isLeaf) close(true);
  };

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
        setPath(value);
        setOpen(true);
      }
      return;
    }
    if (event.target instanceof Element && event.target.closest('button')) return;
    const level = active?.level ?? 0;
    const column = columns[level] ?? [];
    const enabled = column.map((option, index) => (option.disabled ? null : index)).filter((i): i is number => i !== null);
    const position = enabled.indexOf(active?.index ?? -1);
    const step = (offset: number) => {
      const next = position < 0 && offset < 0 ? enabled.length - 1 : (position + offset + enabled.length) % enabled.length;
      return enabled[next];
    };
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = step(event.key === 'ArrowDown' ? 1 : -1);
      if (next !== undefined) focusCell({ level, index: next });
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const nextLevel = level + (event.key === 'ArrowRight' ? 1 : -1);
      const nextIndex = columns[nextLevel]?.findIndex((option) => !option.disabled);
      if (nextIndex !== undefined && nextIndex >= 0) {
        event.preventDefault();
        focusCell({ level: nextLevel, index: nextIndex });
      }
    } else if ((event.key === 'Enter' || event.key === ' ') && active) {
      event.preventDefault();
      const option = column[active.index];
      if (option) pick(active.level, option);
    }
  };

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
          aria-controls={open ? `${generatedId}-panel` : undefined}
          aria-label={label ? undefined : placeholder}
          aria-labelledby={label ? `${generatedId}-label` : undefined}
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (disabled) return;
            if (open) close();
            else { setPath(value); setActive(null); setOpen(true); }
          }}
          className={cn(
            'flex w-full cursor-pointer items-center border border-[var(--merach-gray-3)] bg-[var(--surface)] transition-[border-color,box-shadow] duration-200',
            'rounded-[4px] hover:border-black/22 dark:hover:border-white/30 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
            SIZE_CLASSES[size],
            disabled && 'cursor-not-allowed opacity-40',
          )}
        >
          <span className={cn('min-w-0 flex-1 truncate', value.length ? 'text-[var(--foreground)]' : 'text-[var(--muted)]')}>
            {value.length ? display : placeholder}
          </span>
          {clearable && !disabled && value.length > 0 && (
            <button
              type="button"
              aria-label="清除选择"
              onPointerDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                triggerRef.current?.focus();
                setPath([]);
                setValue([]);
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
          id={`${generatedId}-panel`}
          role="listbox"
          aria-label={label ?? placeholder}
          aria-multiselectable="true"
          tabIndex={-1}
          hidden={!open}
          data-side="bottom"
          className={cn(
            'absolute left-0 top-[calc(100%+6px)] z-40 flex min-w-full max-w-[calc(100vw-16px)] overflow-auto rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] shadow-[var(--merach-shadow-card-hover)]',
            'data-[side=top]:top-auto data-[side=top]:bottom-[calc(100%+6px)]',
          )}
        >
          {columns.map((column, level) => (
            <div
              key={level}
              className={cn('min-w-[160px] flex-1 p-1', level > 0 && 'border-l border-[var(--separator)]')}
            >
              {column.length === 0 && (
                <div className="px-3 py-6 text-center text-[13px] text-[var(--muted)]">无数据</div>
              )}
              {column.map((option, index) => {
                const onPath = path[level] === option.value;
                const isActive = onPath || (active?.level === level && active.index === index);
                return (
                  <div
                    key={option.value}
                    ref={(element) => {
                      if (element) cellRefs.current.set(`${level}-${index}`, element);
                      else cellRefs.current.delete(`${level}-${index}`);
                    }}
                    role="option"
                    tabIndex={-1}
                    aria-selected={onPath}
                    aria-disabled={option.disabled || undefined}
                    data-active={isActive || undefined}
                    onClick={() => pick(level, option)}
                    onPointerEnter={() => setActive({ level, index })}
                    className={cn(
                      'flex min-h-9 cursor-pointer items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-[14px] outline-none transition-colors duration-150',
                      option.disabled && 'pointer-events-none opacity-40',
                      'text-[var(--foreground)] data-[active]:bg-[var(--default)]',
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    {!!option.children?.length && (
                      <ChevronDown aria-hidden className="h-3.5 w-3.5 shrink-0 -rotate-90 text-[var(--muted)]" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

Cascader.displayName = 'Merach.Cascader';
