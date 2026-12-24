import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, CircleCheck, Info, X, XCircle } from 'lucide-react';
import { cn, useLatest, type MerachIntent, type MerachCommonProps } from './utils';

/* Inline alerts use the 6px homepage panel radius and intent-specific text shades. */

export type MerachAlertIntent = Extract<MerachIntent, 'info' | 'success' | 'warning' | 'danger'>;

export interface MerachAlertProps extends MerachCommonProps {
  /** @default "info" */
  intent?: MerachAlertIntent;
  title?: ReactNode;
  description?: ReactNode;
  /** @default false */
  closeable?: boolean;
  onClose?: () => void;
  children?: ReactNode;
}

const INTENT_STYLE = {
  info: { wrap: 'bg-[#179DFC]/10 border-[#179DFC]/22', text: 'text-[#006B99] dark:text-[#14C3FF]', iconDark: 'text-[#14C3FF]', Icon: Info },
  success: { wrap: 'bg-[#08D994]/10 border-[#08D994]/25', text: 'text-[#066A50] dark:text-[#08D994]', iconDark: 'text-[#08D994]', Icon: CircleCheck },
  warning: { wrap: 'bg-[#FF7049]/10 border-[#FF7049]/25', text: 'text-[#B93812] dark:text-[#FF7049]', iconDark: 'text-[#FF7049]', Icon: AlertTriangle },
  danger: { wrap: 'bg-[#D32F2F]/10 border-[#D32F2F]/25', text: 'text-[#B71C1C] dark:text-[#FF6B66]', iconDark: 'text-[#FF6B66]', Icon: XCircle },
} as const;

export const Alert: React.FC<MerachAlertProps> = ({
  intent = 'info',
  title,
  description,
  closeable = false,
  onClose,
  children,
  className,
  style,
}) => {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const { wrap, text, Icon } = INTENT_STYLE[intent];
  return (
    <div
      role="alert"
      className={cn('flex w-full gap-3 rounded-[6px] border p-3.5', wrap, className)}
      style={style}
    >
      <Icon className={cn('mt-px h-[18px] w-[18px] shrink-0', text)} aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <div className={cn('text-[13.5px] font-semibold leading-snug', text)}>{title}</div>}
        {(description || children) && (
          <div className="mt-1 text-[13px] leading-relaxed text-[var(--foreground)]/80">
            {description}
            {children}
          </div>
        )}
      </div>
      {closeable && (
        <button
          type="button"
          aria-label="关闭提示"
          onClick={onClose ?? (() => setDismissed(true))}
          className="ml-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center self-start rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--default)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

Alert.displayName = 'Merach.Alert';

/* Toast uses a 200px homepage pill radius and a theme-inverted surface. */
export type MerachToastIntent = MerachAlertIntent;

export interface MerachToastProps extends MerachCommonProps {
  open: boolean;
  onClose: () => void;
  /** @default "success" */
  intent?: MerachToastIntent;
  title: ReactNode;
  description?: ReactNode;
  /**
   * Auto-dismiss delay in milliseconds. Set to 0 to disable the timer.
   * @default 3000
   */
  duration?: number;
  closeLabel?: string;
}

export const Toast: React.FC<MerachToastProps> = ({
  open,
  onClose,
  intent = 'success',
  title,
  description,
  duration = 3000,
  closeLabel = '关闭通知',
  className,
  style,
}) => {
  const close = useLatest(onClose);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!open) {
      setHovered(false);
      setFocused(false);
      return;
    }
    if (hovered || focused || duration <= 0 || !Number.isFinite(duration)) return;
    const timer = window.setTimeout(() => close.current(), Math.min(duration, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [open, duration, hovered, focused, close]);

  const { iconDark, Icon } = INTENT_STYLE[intent];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-5 z-[120] flex justify-center px-4">
      <div
        className={cn(
          open && 'pointer-events-auto flex max-w-[min(92vw,460px)] items-center gap-2.5 rounded-[200px] bg-black px-5 py-2.5 text-white shadow-[0_12px_30px_rgba(0,0,0,0.22)] dark:bg-white dark:text-black motion-safe:animate-[merach-slide-down_180ms_cubic-bezier(0.22,1,0.36,1)]',
          open && className,
        )}
        style={open ? style : undefined}
        onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        {open && <Icon className={cn('h-[17px] w-[17px] shrink-0', iconDark)} aria-hidden />}
        <div role="status" className="min-w-0 flex-1">
          {open && (
            <>
              <div className="text-[13.5px] font-medium leading-snug tracking-[-0.01em]">{title}</div>
              {description && (
                <div className="mt-0.5 text-[12px] leading-snug opacity-75">
                  {description}
                </div>
              )}
            </>
          )}
        </div>
        {open && <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]"
        >
          <X className="h-3.5 w-3.5" />
        </button>}
      </div>
    </div>
  );
};

Toast.displayName = 'Merach.Toast';
