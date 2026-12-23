import { useId, useRef } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { LoaderCircle, Search as SearchIcon, X } from 'lucide-react';
import { cn, useControllableState, type MerachSize } from './utils';

/* Homepage search: 200px warm-gray capsule by default, 4px crisp field as alternative, with shortcut hint, suggestion chips and an optional action button. */

export type MerachSearchShape = 'pill' | 'default';

export interface MerachSearchProps {
  value?: string;
  /** @default "" */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fired on Enter, action button or suggestion click; receives "" when cleared. */
  onSearch?: (value: string) => void;
  /** @default "搜索" */
  placeholder?: string;
  /** @default "md" */
  size?: MerachSize;
  /**
   * `pill` = 200px capsule on the warm gray-1 surface; `default` = 4px field.
   * @default "pill"
   */
  shape?: MerachSearchShape;
  /**
   * Show a clear glyph when there is content.
   * @default true
   */
  clearable?: boolean;
  /**
   * Replaces the search glyph with a spinner and blocks submission.
   * @default false
   */
  loading?: boolean;
  /** Keyboard hint rendered at the right edge, e.g. "⌘K". */
  shortcut?: string;
  /** Clickable pill chips rendered below the field; clicking one commits the query. */
  suggestions?: string[];
  /** Label of the optional right-hand search button. */
  actionText?: string;
  /** @default false */
  disabled?: boolean;
  /** Applied to the form wrapper. */
  className?: string;
  style?: CSSProperties;
  /** @default "搜索" */
  ariaLabel?: string;
}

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

const ACTION_SIZE: Record<MerachSize, string> = {
  sm: 'h-6 px-3 text-[12px]',
  md: 'h-7 px-4 text-[13px]',
  lg: 'h-8 px-4 text-[14px]',
};

export const Search: React.FC<MerachSearchProps> = ({
  value: valueProp,
  defaultValue = '',
  onChange,
  onSearch,
  placeholder = '搜索',
  size = 'md',
  shape = 'pill',
  clearable = true,
  loading = false,
  shortcut,
  suggestions,
  actionText,
  disabled = false,
  className,
  style,
  ariaLabel = '搜索',
}) => {
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue,
    finalValue: '',
    onChange,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const formId = useId();
  const listId = `${formId}-suggestions`;
  const hasAction = Boolean(actionText);
  const canClear = clearable && !disabled && value.length > 0;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled || loading) return;
    onSearch?.(value);
  };

  const clear = () => {
    setValue('');
    onSearch?.('');
    inputRef.current?.focus();
  };

  const pick = (suggestion: string) => {
    setValue(suggestion);
    onSearch?.(suggestion);
    inputRef.current?.focus();
  };

  return (
    <form role="search" onSubmit={submit} className={cn('w-full', className)} style={style}>
      <div
        className={cn(
          'flex w-full items-center gap-2 border transition-[border-color,box-shadow,background-color] duration-200',
          shape === 'pill'
            ? cn('rounded-[200px] bg-[var(--merach-gray-1)] pl-4', hasAction ? 'pr-1.5' : 'pr-4')
            : cn('rounded-[4px] bg-[var(--surface)] pl-3', hasAction ? 'pr-1' : 'pr-3'),
          shape === 'pill' && 'border-transparent focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
          shape === 'default' &&
            'border-[var(--merach-gray-3)] hover:border-black/22 dark:hover:border-white/30 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
          disabled && 'cursor-not-allowed opacity-40',
        )}
      >
        <span className="flex shrink-0 items-center text-[var(--muted)]" aria-hidden>
          {loading ? (
            <LoaderCircle className={cn('motion-safe:animate-spin', ICON_SIZE[size])} />
          ) : (
            <SearchIcon className={ICON_SIZE[size]} />
          )}
        </span>
        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          aria-label={ariaLabel}
          aria-describedby={suggestions && suggestions.length ? listId : undefined}
          disabled={disabled}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full min-w-0 flex-1 bg-transparent text-[var(--foreground)] outline-none',
            'placeholder:text-[var(--muted)]',
            SIZE_CLASSES[size],
          )}
        />
        {canClear && (
          <button
            type="button"
            aria-label="清空搜索"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clear}
            className="hero-pressable flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-black/8 hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)] dark:hover:bg-white/12"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {shortcut && !canClear && (
          <kbd
            aria-hidden
            className="hidden h-5 shrink-0 items-center rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-1.5 font-sans text-[11px] text-[var(--muted)] tabular-nums sm:inline-flex"
          >
            {shortcut}
          </kbd>
        )}
        {hasAction && (
          <button
            type="submit"
            disabled={disabled || loading}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap font-medium transition-opacity hover:opacity-[0.88] disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
              shape === 'pill' ? 'rounded-[200px]' : 'rounded-[4px]',
              'bg-black text-white dark:bg-white dark:text-black',
              ACTION_SIZE[size],
            )}
          >
            {actionText}
          </button>
        )}
      </div>
      {suggestions && suggestions.length > 0 && (
        <ul id={listId} className="mt-2.5 flex flex-wrap items-center gap-1.5" aria-label="搜索建议">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                disabled={disabled || loading}
                onClick={() => pick(suggestion)}
                className={cn(
                  'inline-flex h-7 cursor-pointer items-center rounded-[200px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-3 text-[12px] text-[var(--merach-gray-7)] transition-colors hover:border-black/35 hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[var(--muted)] dark:hover:border-white/40 dark:hover:text-[var(--foreground)]',
                  value === suggestion && 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black',
                )}
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
};

Search.displayName = 'Merach.Search';
