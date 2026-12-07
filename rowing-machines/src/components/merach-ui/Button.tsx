import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn, type MerachSize } from './utils';

/* Homepage actions use a 4px radius by default and a 200px radius for pill buttons. A 1px border keeps solid and outline variants the same height. */

export type MerachButtonVariant =
  | 'primary'
  | 'brand'
  | 'white'
  | 'outline-white'
  | 'secondary'
  | 'soft'
  | 'outline'
  | 'ghost'
  | 'danger';

export type MerachButtonShape = 'default' | 'pill' | 'rounded';
export type MerachButtonType = NonNullable<ButtonHTMLAttributes<HTMLButtonElement>['type']>;

export interface MerachButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  /** @default "primary" */
  variant?: MerachButtonVariant;
  /** @default "md" */
  size?: MerachSize;
  /**
   * `default` = 4px (homepage CTA); `rounded` also renders 4px. `pill` renders 200px.
   * @default "default"
   */
  shape?: MerachButtonShape;
  /** @default "button" */
  type?: MerachButtonType;
  /**
   * Shows an inline spinner and blocks interaction.
   * @default false
   */
  loading?: boolean;
  /** @default false */
  disabled?: boolean;
  /**
   * Stretch to the full width of the container.
   * @default false
   */
  block?: boolean;
  /** Leading icon (ignored while loading). */
  icon?: ReactNode;
  /** Trailing icon. */
  iconRight?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'min-h-8 gap-1.5 px-4 py-1.5 text-[13px]',
  md: 'min-h-10 gap-2 px-5 py-2.5 text-[14px]',
  lg: 'min-h-12 gap-2 px-7 py-3 text-[15px]',
};

const ICON_SIZE: Record<MerachSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-[18px] w-[18px]',
};

const VARIANT_CLASSES: Record<MerachButtonVariant, string> = {
  // 官网标准实心黑 (.btn-dark) — 暗色模式反白
  primary:
    'border-transparent bg-black text-white hover:opacity-[0.88] dark:bg-white dark:text-black',
  // 星河蓝品牌转化 — WCAG AAA 10.3:1（纯黑文字），严格遵守 ≤6% 占比
  brand:
    'border-transparent bg-[#14C3FF] text-black hover:opacity-[0.88]',
  // 深色 Hero/Banner 实心白 (.btn-white)
  white:
    'border-transparent bg-white text-black hover:opacity-[0.88]',
  // 深色 Hero/Banner 透明白描边 (.btn-outline-white)
  'outline-white':
    'border-white bg-transparent text-white backdrop-blur-[2px] hover:bg-white/12',
  secondary:
    'border-transparent bg-[var(--default)] text-[var(--default-foreground)] hover:bg-[var(--default-hover)]',
  soft:
    'border-transparent bg-[#14C3FF]/12 text-[#006B99] hover:bg-[#14C3FF]/20 dark:text-[#14C3FF]',
  outline:
    'border-[var(--merach-gray-3)] bg-transparent text-[var(--foreground)] hover:border-black/45 hover:bg-black/[0.03] dark:hover:border-white/40 dark:hover:bg-white/[0.06]',
  ghost:
    'border-transparent bg-transparent text-[var(--foreground)] hover:bg-[var(--default)]',
  // WCAG AA 4.98:1 警示红 (#D32F2F + 纯白文字)
  danger:
    'border-transparent bg-[#D32F2F] text-white hover:opacity-[0.90]',
};

export const Button: React.FC<MerachButtonProps> = ({
  variant = 'primary',
  size = 'md',
  shape = 'default',
  loading = false,
  disabled = false,
  block = false,
  icon,
  iconRight,
  children,
  className,
  style,
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'relative select-none items-center justify-center whitespace-nowrap border font-medium leading-[1.3] tracking-[-0.02em]',
        'transition-[opacity,background-color,border-color,transform] duration-200 ease-out active:scale-[0.98]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
        SIZE_CLASSES[size],
        shape === 'pill' ? 'rounded-[200px]' : 'rounded-[4px]',
        VARIANT_CLASSES[variant],
        block ? 'flex w-full' : 'inline-flex',
        isDisabled && 'pointer-events-none cursor-not-allowed opacity-40',
        className,
      )}
      style={style}
      {...rest}
    >
      {loading ? (
        <LoaderCircle className={cn('motion-safe:animate-spin', ICON_SIZE[size])} aria-hidden />
      ) : (
        icon && (
          <span className={cn('inline-flex items-center', ICON_SIZE[size])} aria-hidden>
            {icon}
          </span>
        )
      )}
      {children}
      {!loading && iconRight && (
        <span className={cn('inline-flex items-center', ICON_SIZE[size])} aria-hidden>
          {iconRight}
        </span>
      )}
    </button>
  );
};

Button.displayName = 'Merach.Button';
