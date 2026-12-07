import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, CircleCheck, Info, X, XCircle } from 'lucide-react';
import { cn, useLatest, type MerachCommonProps } from './utils';

/* Floating notification card: 6px panel radius, overlay surface, modal elevation. */

export type MerachNotificationIntent = 'info' | 'success' | 'warning' | 'danger';

export type MerachNotificationPlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface MerachNotificationProps extends MerachCommonProps {
  open: boolean;
  onClose: () => void;
  /** @default "info" */
  intent?: MerachNotificationIntent;
  /** @default "top-right" */
  placement?: MerachNotificationPlacement;
  title?: ReactNode;
  description?: ReactNode;
  /** Extra content rendered below the description, e.g. action buttons. */
  action?: ReactNode;
  /** @default true */
  closeable?: boolean;
  /**
   * Auto-dismiss delay in milliseconds. Set to 0 to disable the timer.
   * @default 4500
   */
  duration?: number;
  /**
   * Render statically in-flow (ignores `open`, `placement` and `duration`) for previews.
   * @default false
   */
  inline?: boolean;
}

const INTENT_STYLE = {
  info: { text: 'text-[#0077A8] dark:text-[#14C3FF]', Icon: Info },
  success: { text: 'text-[#066A50] dark:text-[#08D994]', Icon: CircleCheck },
  warning: { text: 'text-[#B93812] dark:text-[#FF7049]', Icon: AlertTriangle },
  danger: { text: 'text-[#B71C1C] dark:text-[#FF6B66]', Icon: XCircle },
} as const;

/* Full class literals are required so Tailwind's scanner can detect them. */
const PLACEMENT_STYLE: Record<MerachNotificationPlacement, { wrap: string; animate: string }> = {
  'top-right': {
    wrap: 'top-5 right-5 items-end',
    animate: 'motion-safe:animate-[merach-slide-left_200ms_cubic-bezier(0.22,1,0.36,1)]',
  },
  'top-left': {
    wrap: 'top-5 left-5 items-start',
    animate: 'motion-safe:animate-[merach-slide-right_200ms_cubic-bezier(0.22,1,0.36,1)]',
  },
  'bottom-right': {
    wrap: 'bottom-5 right-5 items-end',
    animate: 'motion-safe:animate-[merach-slide-up_220ms_cubic-bezier(0.22,1,0.36,1)]',
  },
  'bottom-left': {
    wrap: 'bottom-5 left-5 items-start',
    animate: 'motion-safe:animate-[merach-slide-up_220ms_cubic-bezier(0.22,1,0.36,1)]',
  },
};

export const Notification: React.FC<MerachNotificationProps> = ({
  open,
  onClose,
  intent = 'info',
  placement = 'top-right',
  title,
  description,
  action,
  closeable = true,
  duration = 4500,
  inline = false,
  className,
  style,
}) => {
  const close = useLatest(onClose);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!open || inline) {
      setHovered(false);
      setFocused(false);
      return;
    }
    if (hovered || focused || duration <= 0 || !Number.isFinite(duration)) return;
    const timer = window.setTimeout(() => close.current(), Math.min(duration, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [open, inline, duration, hovered, focused, close]);

  if (!inline && !open) return null;

  const { text, Icon } = INTENT_STYLE[intent];
  const { wrap, animate } = PLACEMENT_STYLE[placement];
  const urgent = intent === 'warning' || intent === 'danger';

  const card = (
    <div
      role={urgent ? 'alert' : 'status'}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.defaultPrevented && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.stopPropagation();
          close.current();
        }
      }}
      className={cn(
        'pointer-events-auto flex w-[min(92vw,380px)] gap-3 rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] p-4 shadow-[var(--merach-shadow-modal)]',
        !inline && animate,
        className,
      )}
      style={style}
      onPointerEnter={(event) => { if (!inline && event.pointerType !== 'touch') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => { if (!inline) setFocused(true); }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <Icon className={cn('mt-px h-[18px] w-[18px] shrink-0', text)} aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <div className="text-[13.5px] font-semibold leading-snug text-[var(--foreground)]">{title}</div>}
        {description && (
          <div className="mt-1 text-[13px] leading-relaxed text-[var(--foreground)]/80">{description}</div>
        )}
        {action && <div className="mt-3 flex items-center gap-2">{action}</div>}
      </div>
      {closeable && (
        <button
          type="button"
          aria-label="关闭通知"
          onClick={() => close.current()}
          className="-mr-1 -mt-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center self-start rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--default)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      )}
    </div>
  );

  if (inline) return card;

  return (
    <div className={cn('pointer-events-none fixed z-[120] flex flex-col', wrap)}>
      {card}
    </div>
  );
};

Notification.displayName = 'Merach.Notification';
