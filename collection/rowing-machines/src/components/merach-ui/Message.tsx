import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, CircleCheck, Info, Loader2, X, XCircle } from 'lucide-react';
import { cn, useLatest, type MerachCommonProps } from './utils';

/* Global message: homepage dark pill toast (200px radius, theme-inverted surface). */

export type MerachMessageIntent = 'info' | 'success' | 'warning' | 'danger' | 'loading';

export interface MerachMessageProps extends MerachCommonProps {
  open: boolean;
  onClose: () => void;
  /** @default "info" */
  intent?: MerachMessageIntent;
  content: ReactNode;
  /**
   * Auto-dismiss delay in milliseconds. Set to 0 to disable the timer.
   * @default 3000
   */
  duration?: number;
}

export interface MerachMessageItem {
  id: string;
  content: ReactNode;
  /** @default "info" */
  intent?: MerachMessageIntent;
  /**
   * Per-item auto-dismiss delay in milliseconds. Set to 0 to disable the timer.
   * @default 3000
   */
  duration?: number;
}

export interface MerachMessageListProps extends MerachCommonProps {
  items: MerachMessageItem[];
  /** Fired when an item is dismissed by timer or close button. */
  onDismiss?: (id: string) => void;
}

const INTENT_STYLE = {
  info: { icon: 'text-[#14C3FF] dark:text-[#006B99]', Icon: Info },
  success: { icon: 'text-[#08D994] dark:text-[#066A50]', Icon: CircleCheck },
  warning: { icon: 'text-[#FF7049] dark:text-[#B93812]', Icon: AlertTriangle },
  danger: { icon: 'text-[#FF6B66] dark:text-[#B71C1C]', Icon: XCircle },
  loading: { icon: 'text-[#14C3FF] dark:text-[#006B99]', Icon: Loader2 },
} as const;

const PILL_CLASS =
  'pointer-events-auto flex w-fit max-w-[min(92vw,460px)] items-center gap-2.5 rounded-[200px] bg-black px-5 py-2.5 text-white shadow-[0_12px_30px_rgba(0,0,0,0.22)] dark:bg-white dark:text-black motion-safe:animate-[merach-slide-down_180ms_cubic-bezier(0.22,1,0.36,1)]';

interface PillProps extends Omit<MerachMessageProps, 'open' | 'onClose'> {
  onClose?: () => void;
  onDismiss?: () => void;
}

/** Pill body with a timer that pauses while hovered or focused. */
function MessagePill({
  intent = 'info',
  content,
  duration = 3000,
  onClose,
  onDismiss,
  className,
  style,
}: PillProps) {
  const dismiss = onClose ?? onDismiss;
  const close = useLatest(dismiss);
  const canClose = dismiss !== undefined;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!canClose || hovered || focused || duration <= 0 || !Number.isFinite(duration)) return;
    const timer = window.setTimeout(() => close.current?.(), Math.min(duration, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [duration, hovered, focused, close, canClose]);

  const { icon, Icon } = INTENT_STYLE[intent];
  const urgent = intent === 'warning' || intent === 'danger';

  return (
    <div
      role={urgent ? 'alert' : 'status'}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.defaultPrevented && canClose) {
          event.preventDefault();
          event.stopPropagation();
          close.current?.();
        }
      }}
      className={cn(PILL_CLASS, className)}
      style={style}
      onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <Icon
        className={cn('h-[17px] w-[17px] shrink-0', icon, intent === 'loading' && 'motion-safe:animate-spin')}
        aria-hidden
      />
      <div className="min-w-0 text-[13.5px] font-medium leading-snug tracking-[-0.01em]">{content}</div>
      {canClose && <button
        type="button"
        aria-label="关闭消息"
        onClick={() => close.current?.()}
        className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]"
      >
        <X className="h-3.5 w-3.5" aria-hidden />
      </button>}
    </div>
  );
}

/** Single controlled global message, centered at the top of the viewport. */
export const Message: React.FC<MerachMessageProps> = ({ open, ...pill }) => {
  if (!open) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-5 z-[120] flex justify-center px-4">
      <MessagePill {...pill} />
    </div>
  );
};

Message.displayName = 'Merach.Message';

/** Stacks concurrent global messages at top-center; each item owns its timer. */
export const MessageList: React.FC<MerachMessageListProps> = ({ items, onDismiss, className, style }) => {
  if (items.length === 0) return null;
  return (
    <div
      className={cn('pointer-events-none fixed inset-x-0 top-5 z-[120] flex flex-col items-center gap-2 px-4', className)}
      style={style}
    >
      {items.map((item) => (
        <MessagePill
          key={item.id}
          intent={item.intent}
          content={item.content}
          duration={item.duration}
          onDismiss={onDismiss ? () => onDismiss(item.id) : undefined}
        />
      ))}
    </div>
  );
};

MessageList.displayName = 'Merach.MessageList';
