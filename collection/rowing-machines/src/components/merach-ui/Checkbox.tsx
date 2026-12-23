import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Native checkboxes with standalone, grouped and indeterminate states. */

interface CheckboxGroupContextValue {
  value: Array<string | number>;
  disabled: boolean;
  max?: number;
  toggle: (v: string | number) => void;
}

const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);

export type MerachCheckboxGroupDirection = 'horizontal' | 'vertical';

export interface MerachCheckboxGroupProps extends MerachCommonProps {
  value?: Array<string | number>;
  /** @default [] */
  defaultValue?: Array<string | number>;
  onChange?: (value: Array<string | number>) => void;
  /** Cap selectable items; further options render disabled. */
  max?: number;
  /** @default "vertical" */
  direction?: MerachCheckboxGroupDirection;
  /** @default false */
  disabled?: boolean;
  children: ReactNode;
  ariaLabel?: string;
}

export const CheckboxGroup: React.FC<MerachCheckboxGroupProps> = ({
  value: valueProp,
  defaultValue = [],
  onChange,
  max: maxProp,
  direction = 'vertical',
  disabled = false,
  children,
  className,
  style,
  ariaLabel,
}) => {
  const [value, setValue] = useControllableState<Array<string | number>>({
    value: valueProp,
    defaultValue,
    finalValue: [],
    onChange,
  });

  const max = maxProp !== undefined && Number.isFinite(maxProp) ? Math.max(0, Math.floor(maxProp)) : undefined;
  const toggle = (option: string | number) => {
    if (disabled) return;
    setValue((prev) => {
      const selected = new Set(prev);
      if (!selected.delete(option)) {
        if (max !== undefined && selected.size >= max) return prev;
        selected.add(option);
      }
      return [...selected];
    });
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        direction === 'horizontal' ? 'flex flex-wrap items-center gap-x-5 gap-y-2.5' : 'flex flex-col gap-3',
        className,
      )}
      style={style}
    >
      <CheckboxGroupContext.Provider value={{ value, disabled, max, toggle }}>
        {children}
      </CheckboxGroupContext.Provider>
    </div>
  );
};

export interface MerachCheckboxProps extends MerachCommonProps {
  /** Option identity inside a group. */
  value?: string | number;
  checked?: boolean;
  /** @default false */
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** @default false */
  indeterminate?: boolean;
  ariaLabel?: string;
  /** @default false */
  disabled?: boolean;
  children?: ReactNode;
}

export const Checkbox: React.FC<MerachCheckboxProps> = ({
  value,
  checked: checkedProp,
  defaultChecked = false,
  onChange,
  indeterminate = false,
  ariaLabel,
  disabled = false,
  children,
  className,
  style,
}) => {
  const group = useContext(CheckboxGroupContext);

  const [standaloneChecked, setStandaloneChecked] = useControllableState<boolean>({
    value: checkedProp,
    defaultValue: defaultChecked,
    finalValue: false,
    onChange,
  });

  if (group) {
    const isChecked = value !== undefined && group.value.includes(value);
    const capReached = group.max !== undefined && !isChecked && new Set(group.value).size >= group.max;
    const isDisabled = disabled || group.disabled || capReached || value === undefined;

    return (
      <GroupCheckbox
        label={children}
        ariaLabel={ariaLabel ?? (children == null && value !== undefined ? String(value) : undefined)}
        className={className}
        style={style}
        checked={isChecked}
        indeterminate={indeterminate}
        disabled={isDisabled}
        onToggle={() => { if (value !== undefined) group.toggle(value); }}
      />
    );
  }

  return (
    <GroupCheckbox
      label={children}
      ariaLabel={ariaLabel ?? (children == null && value !== undefined ? String(value) : undefined)}
      className={className}
      style={style}
      checked={standaloneChecked}
      indeterminate={indeterminate}
      disabled={disabled}
      onToggle={setStandaloneChecked}
    />
  );
};

interface GroupCheckboxProps {
  label?: ReactNode;
  ariaLabel?: string;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  onToggle: (checked: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

const GroupCheckbox: React.FC<GroupCheckboxProps> = ({
  label,
  ariaLabel,
  checked,
  indeterminate,
  disabled,
  onToggle,
  className,
  style,
}) => {
  const active = checked || indeterminate;
  const inputRef = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label
      className={cn(
        'inline-flex min-h-6 items-center gap-2.5',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      )}
      style={style}
    >
      <input
        ref={inputRef}
        type="checkbox"
        aria-label={ariaLabel}
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          event.currentTarget.indeterminate = indeterminate;
          onToggle(event.currentTarget.checked);
        }}
      />
      <span
        aria-hidden
        className={cn(
          'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#14C3FF]',
          active
            ? 'border-[#0077A8] bg-[#14C3FF] dark:border-[#14C3FF]'
            : 'border-[var(--merach-gray-3)] bg-[var(--surface)] hover:border-black/45 dark:hover:border-white/50',
        )}
      >
        {indeterminate ? (
          <Minus className="h-3 w-3 text-[#101820]" strokeWidth={3} />
        ) : checked ? (
          <Check className="h-3 w-3 text-[#101820]" strokeWidth={3.2} />
        ) : null}
      </span>
      {label !== undefined && (
        <span className="text-[14px] leading-none text-[var(--foreground)]">{label}</span>
      )}
    </label>
  );
};

Checkbox.displayName = 'Merach.Checkbox';
CheckboxGroup.displayName = 'Merach.CheckboxGroup';
