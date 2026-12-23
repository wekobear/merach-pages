import { cloneElement, isValidElement, useRef } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { Button } from './Button';
import { Popover, type MerachPopoverPlacement } from './Popover';
import { cn, useControllableState } from './utils';

/* Lightweight inline confirmation card built on the Merach Popover. */

export type MerachPopconfirmPlacement = MerachPopoverPlacement;

export interface MerachPopconfirmProps {
  /** @default "确认执行此操作？" */
  title?: ReactNode;
  /** Secondary line under the title. */
  description?: ReactNode;
  /** @default "确认" */
  confirmText?: ReactNode;
  /** @default "取消" */
  cancelText?: ReactNode;
  /** Switches the icon tone and the confirm button to `variant="danger"` (#D32F2F). @default false */
  danger?: boolean;
  /** Preferred side of the trigger; flips when the viewport lacks room. @default "top" */
  placement?: MerachPopconfirmPlacement;
  /** Fired after the confirm button is pressed; the card closes afterwards. */
  onConfirm?: () => void;
  /** Fired after the cancel button is pressed; the card closes afterwards. */
  onCancel?: () => void;
  /** Controlled visibility. */
  open?: boolean;
  /** Request a visibility change (trigger, Escape, click outside, confirm, cancel). */
  onOpenChange?: (open: boolean) => void;
  /** @default false */
  disabled?: boolean;
  /** Trigger element. */
  children: ReactNode;
  /** Extra classes for the inline trigger wrapper. */
  className?: string;
  /** Inline styles for the trigger wrapper. */
  style?: CSSProperties;
}

export const Popconfirm: React.FC<MerachPopconfirmProps> = ({
  title = '确认执行此操作？',
  description,
  confirmText = '确认',
  cancelText = '取消',
  danger = false,
  placement = 'top',
  onConfirm,
  onCancel,
  open: openProp,
  onOpenChange,
  disabled = false,
  children,
  className,
  style,
}) => {
  const [open, setOpen] = useControllableState<boolean>({ value: openProp, finalValue: false, onChange: onOpenChange });
  const rootRef = useRef<HTMLDivElement>(null);
  const Icon = danger ? AlertTriangle : Info;
  const trigger = disabled && isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? cloneElement(children, { 'aria-disabled': true })
    : children;

  // Resolve the action, close the card and hand focus back to the trigger.
  const finish = (callback?: () => void) => {
    if (disabled) return;
    callback?.();
    setOpen(false);
    rootRef.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
  };

  return (
    <div
      ref={rootRef}
      aria-disabled={disabled || undefined}
      onClickCapture={(event) => {
        if (disabled) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      className={cn('inline-flex', disabled && 'cursor-not-allowed', className)}
      style={style}
    >
      <Popover
        open={disabled ? false : open}
        onOpenChange={disabled ? undefined : setOpen}
        placement={placement}
        panelClassName="w-[260px]"
        content={
          <div className="flex items-start gap-2.5">
            <Icon
              aria-hidden
              strokeWidth={2}
              className={cn(
                'mt-0.5 h-4 w-4 shrink-0',
                danger ? 'text-[#B71C1C] dark:text-[#FF6B66]' : 'text-[#0077A8] dark:text-[#14C3FF]',
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold leading-[1.4] tracking-[-0.01em] text-[var(--foreground)]">
                {title}
              </div>
              {description != null && (
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--merach-gray-7)] dark:text-[var(--muted)]">
                  {description}
                </p>
              )}
              <div className="mt-3 flex items-center justify-end gap-2">
                <Button size="sm" variant="secondary" onClick={() => finish(onCancel)}>
                  {cancelText}
                </Button>
                <Button size="sm" variant={danger ? 'danger' : 'primary'} onClick={() => finish(onConfirm)}>
                  {confirmText}
                </Button>
              </div>
            </div>
          </div>
        }
      >
        {trigger}
      </Popover>
    </div>
  );
};

Popconfirm.displayName = 'Merach.Popconfirm';
