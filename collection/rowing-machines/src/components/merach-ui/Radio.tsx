import { createContext, useContext, useId } from 'react';
import type { ReactNode } from 'react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Grouped native radio controls with dot and segmented pill variants. */

export type MerachRadioVariant = 'dot' | 'pill';

interface RadioGroupContextValue {
  value: unknown;
  disabled: boolean;
  variant: MerachRadioVariant;
  onSelect: (value: unknown) => void;
  name: string;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export type MerachRadioGroupDirection = 'horizontal' | 'vertical';

export interface MerachRadioGroupProps<T = unknown> extends MerachCommonProps {
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  /** @default "horizontal" */
  direction?: MerachRadioGroupDirection;
  /** @default "dot" */
  variant?: MerachRadioVariant;
  /** @default false */
  disabled?: boolean;
  children: ReactNode;
  ariaLabel?: string;
}

export function RadioGroup<T = unknown>(props: MerachRadioGroupProps<T>) {
  const {
    value: valueProp,
    defaultValue,
    onChange,
    direction = 'horizontal',
    variant = 'dot',
    disabled = false,
    children,
    className,
    style,
    ariaLabel,
  } = props;

  const name = useId();
  const [value, setValue] = useControllableState<unknown>({
    value: valueProp,
    defaultValue,
    finalValue: undefined,
    onChange: (v) => onChange?.(v as T),
  });

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        direction === 'horizontal'
          ? 'flex flex-wrap items-center gap-x-5 gap-y-2.5'
          : 'flex flex-col gap-3',
        className,
      )}
      style={style}
    >
      <RadioGroupContext.Provider
        value={{
          value,
          disabled,
          variant,
          onSelect: (option) => setValue(() => option),
          name,
        }}
      >
        {children}
      </RadioGroupContext.Provider>
    </div>
  );
}

export interface MerachRadioProps extends MerachCommonProps {
  value: unknown;
  children?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
}

export const Radio: React.FC<MerachRadioProps> = ({ value, children, ariaLabel, disabled = false, className, style }) => {
  const group = useContext(RadioGroupContext);
  if (!group) {
    throw new Error('[Merach UI] <Radio> must be used inside a <RadioGroup>.');
  }

  const isDisabled = disabled || group.disabled || value === undefined;
  const checked = value !== undefined && Object.is(group.value, value);
  const focus = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--foreground)]';

  return (
    <label
      className={cn(
        'inline-flex min-h-6 items-center gap-2',
        isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      )}
      style={style}
    >
      <input
        type="radio"
        name={group.name}
        className="peer sr-only"
        aria-label={ariaLabel ?? (children == null && (typeof value === 'number' || typeof value === 'string') ? String(value) : undefined)}
        checked={checked}
        disabled={isDisabled}
        onChange={() => group.onSelect(value)}
      />
      {group.variant === 'dot' ? (
        <span
          aria-hidden
          className={cn(
            'relative flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 bg-[var(--surface)] transition-colors duration-150',
            focus,
            checked
              ? 'border-[#0369A1] dark:border-[#14C3FF]'
              : 'border-[var(--muted)] hover:border-[var(--foreground)]',
            isDisabled && 'bg-[var(--default)]',
          )}
        >
          {checked && (
            <span className="h-2 w-2 rounded-full bg-[#0369A1] dark:bg-[#14C3FF] transition-transform duration-150" />
          )}
        </span>
      ) : (
        <span
          className={cn(
            'hero-pressable inline-flex h-8 items-center rounded-full px-4 text-[13px] font-medium transition-colors duration-150',
            focus,
            checked
              ? 'bg-[#101820] text-white dark:bg-[#FAFAFA] dark:text-[#101820]'
              : 'bg-[var(--default)] text-[var(--default-foreground)] hover:bg-[var(--default-hover)]',
            isDisabled && 'pointer-events-none',
          )}
        >
          {children}
        </span>
      )}
      {group.variant === 'dot' && (
        <span className="text-[14px] leading-none text-[var(--foreground)]">{children}</span>
      )}
    </label>
  );
};

Radio.displayName = 'Merach.Radio';
RadioGroup.displayName = 'Merach.RadioGroup';
