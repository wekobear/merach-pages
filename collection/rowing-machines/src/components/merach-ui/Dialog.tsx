import { useId } from 'react';
import { Modal } from './Modal';
import { cn, type MerachCommonProps } from './utils';
import { Button } from './Button';

/* Homepage modal panel with a 16px radius, 520px max width and 24px padding. */

export interface MerachDialogProps extends MerachCommonProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** @default "确定" */
  confirmText?: string;
  /** @default "取消" */
  cancelText?: string;
  onConfirm?: () => void;
  /** @default false */
  confirmLoading?: boolean;
  /**
   * Uses the Merach error red and white text for the confirm action.
   * @default false
   */
  danger?: boolean;
  /**
   * Set to false to hide the cancel action.
   * @default true
   */
  showCancel?: boolean;
  children?: React.ReactNode;
}

export const Dialog: React.FC<MerachDialogProps> = ({
  open,
  onClose,
  title,
  description,
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  confirmLoading = false,
  danger = false,
  showCancel = true,
  children,
  className,
  style,
}) => {
  const titleId = useId();
  const descriptionId = useId();
  const hasTitle = title != null && title !== '';
  const hasDescription = description != null && description !== '';

  return (
    <Modal
      open={open}
      onDismiss={onClose}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-label={hasTitle ? undefined : '弹窗'}
      aria-describedby={hasDescription ? descriptionId : undefined}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 open:flex backdrop:bg-black/50 backdrop:backdrop-blur-[4px]"
    >
      <div
        className={cn(
          'relative max-h-full w-full max-w-[520px] overflow-y-auto overscroll-contain rounded-[16px] bg-[var(--overlay)] p-6 shadow-[var(--merach-shadow-modal)]',
          'motion-safe:animate-[merach-zoom-in_160ms_cubic-bezier(0.22,1,0.36,1)]',
          className,
        )}
        style={style}
      >
        {(hasTitle || hasDescription) && (
          <div className="mb-4">
            {hasTitle && (
              <h2
                id={titleId}
                className="text-[16.5px] font-semibold tracking-[-0.01em] text-[var(--foreground)]"
              >
                {title}
              </h2>
            )}
            {hasDescription && (
              <div id={descriptionId} className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">
                {description}
              </div>
            )}
          </div>
        )}
        {children && <div className="text-[14px] text-[var(--foreground)]">{children}</div>}
        <div className="mt-5 flex items-center justify-end gap-2.5">
          {showCancel && (
            <Button variant="secondary" size="md" onClick={onClose} disabled={confirmLoading}>
              {cancelText}
            </Button>
          )}
          <Button
            variant={danger ? 'danger' : 'primary'}
            size="md"
            loading={confirmLoading}
            onClick={onConfirm ?? onClose}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

Dialog.displayName = 'Merach.Dialog';
