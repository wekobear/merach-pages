import { useId } from 'react';
import type { ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Binary control with a loading state and optional label and description. */

export type MerachSwitchSize = 'sm' | 'md';

export interface MerachSwitchProps extends MerachCommonProps {
  checked?: boolean;
  /** @default false */
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /**
   * Async pending state — the thumb shows a spinner.
   * @default false
   */
  loading?: boolean;
  /** @default false */
  disabled?: boolean;
  /** @default "md" */
  size?: MerachSwitchSize;
  /** Visible label beside the switch. */
  label?: ReactNode;
  /** @default visible label, falling back to 开关 */
  ariaLabel?: string;
  description?: ReactNode;
  id?: string;
}

const TRACK = {
  sm: 'h-5 w-9 p-[3px]',
  md: 'h-6 w-11 p-[3px]',
} as const;

const THUMB = {
  sm: 'h-[14px] w-[14px]',
  md: 'h-[18px] w-[18px]',
} as const;

const TRANSLATE = {
  sm: 'translate-x-4',
  md: 'translate-x-5',
} as const;

export const Switch: React.FC<MerachSwitchProps> = ({
  checked: checkedProp,
  defaultChecked = false,
  onChange,
  loading = false,
  disabled = false,
  size = 'md',
  label,
  ariaLabel,
  description,
  id,
  className,
  style,
}) => {
  const [checked, setChecked] = useControllableState<boolean>({
    value: checkedProp,
    defaultValue: defaultChecked,
    finalValue: false,
    onChange,
  });
  const isDisabled = disabled || loading;
  const generatedId = useId();
  const hasLabel = label != null && label !== '';
  const hasDescription = description != null && description !== '';

  const control = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? (hasLabel ? undefined : '开关')}
      aria-labelledby={hasLabel && !ariaLabel ? `${generatedId}-label` : undefined}
      aria-describedby={hasDescription ? `${generatedId}-description` : undefined}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      onClick={() => setChecked((previous) => !previous)}
      className={cn(
        'hero-pressable relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]',
        TRACK[size],
        checked ? 'bg-[#14C3FF]' : 'bg-[#D4D4D8] hover:bg-[#C6C6CC] dark:bg-white/20 dark:hover:bg-white/28',
        isDisabled && 'cursor-not-allowed opacity-45',
        className,
      )}
      style={style}
    >
      <span
        aria-hidden
        className={cn(
          'flex items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.22)] motion-safe:transition-transform motion-safe:duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
          checked && TRANSLATE[size],
          checked && (size === 'sm' ? 'rtl:-translate-x-4' : 'rtl:-translate-x-5'),
          THUMB[size],
        )}
      >
        {loading && (
          <LoaderCircle
            className={cn('motion-safe:animate-spin text-[#52525b]', size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3')}
          />
        )}
      </span>
    </button>
  );

  if (!hasLabel && !hasDescription) return control;

  return (
    <label
      className={cn(
        'inline-flex items-center gap-3',
        isDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
      )}
    >
      {control}
      <span className="flex flex-col gap-0.5">
        {hasLabel && <span id={`${generatedId}-label`} className="text-[14px] font-medium text-[var(--foreground)]">{label}</span>}
        {hasDescription && (
          <span id={`${generatedId}-description`} className="text-[12.5px] leading-snug text-[var(--muted)]">{description}</span>
        )}
      </span>
    </label>
  );
};

Switch.displayName = 'Merach.Switch';
