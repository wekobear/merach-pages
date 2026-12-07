import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { Tag, type MerachTagSize } from './Tag';
import type { MerachInputStatus } from './Input';
import { cn, useControllableState, type MerachSize } from './utils';

/* Multi-tag input with a 4px radius. Enter or comma commits a tag, Backspace on an empty field removes the last one. */

export interface MerachInputTagProps {
  value?: string[];
  /** @default [] */
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  /** @default "输入后按 Enter 添加" */
  placeholder?: string;
  label?: string;
  /** Maximum number of tags; further entries are ignored. */
  maxTags?: number;
  /**
   * Allow the same tag to be added more than once.
   * @default false
   */
  allowDuplicate?: boolean;
  /**
   * Show a clear-all glyph when there are tags.
   * @default false
   */
  clearable?: boolean;
  /** @default false */
  disabled?: boolean;
  /** @default false */
  readOnly?: boolean;
  /** @default "md" */
  size?: MerachSize;
  /** @default "default" */
  status?: MerachInputStatus;
  helperText?: string;
  className?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'min-h-9',
  md: 'min-h-10',
  lg: 'min-h-11',
};

const TEXT_SIZE: Record<MerachSize, string> = {
  sm: 'text-[13px]',
  md: 'text-[14px]',
  lg: 'text-[15px]',
};

const TAG_SIZE: Record<MerachSize, MerachTagSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'md',
};

const STATUS_RING: Record<MerachInputStatus, string> = {
  default:
    'border-[var(--merach-gray-3)] hover:border-black/22 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20 dark:hover:border-white/30',
  error: 'border-[#D32F2F] focus-within:border-[#D32F2F] focus-within:ring-2 focus-within:ring-[#D32F2F]/20 dark:border-[#FF7049] dark:focus-within:ring-[#FF7049]/25',
  success: 'border-[#08D994] focus-within:border-[#08D994] focus-within:ring-2 focus-within:ring-[#08D994]/25',
};

const HELPER_TONE: Record<MerachInputStatus, string> = {
  default: 'text-[var(--muted)]',
  error: 'text-[#B93812] dark:text-[#FF7049]',
  success: 'text-[#066A50] dark:text-[#08D994]',
};

export const InputTag: React.FC<MerachInputTagProps> = ({
  value: valueProp,
  defaultValue = [],
  onChange,
  placeholder = '输入后按 Enter 添加',
  label,
  maxTags,
  allowDuplicate = false,
  clearable = false,
  disabled = false,
  readOnly = false,
  size = 'md',
  status = 'default',
  helperText,
  className,
  style,
}) => {
  const [tags, setTags] = useControllableState<string[]>({
    value: valueProp,
    defaultValue,
    finalValue: [],
    onChange,
  });
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const inputId = `${generatedId}-input`;
  const helperId = `${generatedId}-helper`;
  const readOnlyInput = disabled || readOnly;
  const canClear = clearable && !readOnlyInput && tags.length > 0;

  const commit = (raw: string) => {
    const tag = raw.trim();
    if (!tag) return;
    if (maxTags !== undefined && tags.length >= maxTags) return;
    if (!allowDuplicate && tags.some((item) => item === tag)) return;
    setTags([...tags, tag]);
  };

  const remove = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (readOnlyInput || event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
      event.preventDefault();
      commit(input);
      setInput('');
    } else if (event.key === 'Backspace' && input === '' && tags.length > 0) {
      event.preventDefault();
      setTags(tags.slice(0, -1));
    } else if (event.key === 'Escape' && input) {
      event.preventDefault();
      event.stopPropagation();
      setInput('');
    }
  };

  return (
    <div className={cn('w-full', className)} style={style}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
          {label}
        </label>
      )}
      <div
        className={cn(
          'flex w-full flex-wrap items-center gap-1 rounded-[4px] border bg-[var(--surface)] px-2 py-1 transition-[border-color,box-shadow] duration-200',
          SIZE_CLASSES[size],
          STATUS_RING[status],
          disabled && 'cursor-not-allowed opacity-40',
          readOnly && !disabled && 'bg-[var(--default)]',
        )}
      >
        {tags.map((tag, index) => (
          <Tag
            key={`${tag}-${index}`}
            size={TAG_SIZE[size]}
            closeable={!readOnlyInput}
            onClose={() => remove(index)}
            className="max-w-full"
          >
            <span className="block min-w-0 truncate">{tag}</span>
          </Tag>
        ))}
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          disabled={disabled}
          readOnly={readOnly}
          value={input}
          placeholder={tags.length === 0 ? placeholder : undefined}
          aria-label={label ? undefined : placeholder}
          aria-invalid={status === 'error' || undefined}
          aria-describedby={helperText ? helperId : undefined}
          autoComplete="off"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          className={cn(
            'h-6 min-w-[120px] flex-1 bg-transparent text-[var(--foreground)] outline-none',
            'placeholder:text-[var(--muted)]',
            TEXT_SIZE[size],
          )}
        />
        {canClear && (
          <button
            type="button"
            aria-label="清空全部标签"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setTags([]);
              inputRef.current?.focus();
            }}
            className="hero-pressable flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-black/8 hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)] dark:hover:bg-white/12"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {helperText && (
        <span id={helperId} className={cn('mt-1.5 block text-[12px] leading-snug', HELPER_TONE[status])}>
          {helperText}
        </span>
      )}
    </div>
  );
};

InputTag.displayName = 'Merach.InputTag';
