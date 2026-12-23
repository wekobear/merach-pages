import { useId } from 'react';
import { Modal } from './Modal';
import { X } from 'lucide-react';
import { cn, type MerachCommonProps } from './utils';

/* Modal drawer with edge-aligned side panels and 16px exposed corners on top and bottom sheets. */

export type MerachDrawerSide = 'right' | 'left' | 'bottom' | 'top';

export type MerachDrawerTone = 'surface' | 'dark';

export interface MerachDrawerProps extends MerachCommonProps {
  open: boolean;
  onClose: () => void;
  /** @default "right" */
  side?: MerachDrawerSide;
  /**
   * `surface` follows theme; `dark` uses official homepage mobile drawer (#111111).
   * @default "surface"
   */
  tone?: MerachDrawerTone;
  title?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  /**
   * Width for left/right drawers, height for top/bottom.
   * @default 340
   */
  size?: number | string;
  /** @default true */
  closeable?: boolean;
}

const PANEL_BASE: Record<MerachDrawerSide, string> = {
  right: 'right-0 top-0 h-full rounded-none motion-safe:animate-[merach-slide-left_200ms_cubic-bezier(0.22,1,0.36,1)]',
  left: 'left-0 top-0 h-full rounded-none motion-safe:animate-[merach-slide-right_200ms_cubic-bezier(0.22,1,0.36,1)]',
  bottom: 'bottom-0 left-0 w-full rounded-t-[16px] motion-safe:animate-[merach-slide-up_220ms_cubic-bezier(0.22,1,0.36,1)]',
  top: 'top-0 left-0 w-full rounded-b-[16px] motion-safe:animate-[merach-slide-down_180ms_cubic-bezier(0.22,1,0.36,1)]',
};

export const Drawer: React.FC<MerachDrawerProps> = ({
  open,
  onClose,
  side = 'right',
  tone = 'surface',
  title,
  children,
  footer,
  size = 340,
  closeable = true,
  className,
  style,
}) => {
  const titleId = useId();
  const hasTitle = title != null && title !== '';
  const horizontal = side === 'left' || side === 'right';
  const isDark = tone === 'dark';

  return (
    <Modal
      open={open}
      onDismiss={onClose}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-label={hasTitle ? undefined : '抽屉'}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-black/55 backdrop:backdrop-blur-[4px]"
    >
      <div
        className={cn(
          'absolute flex max-h-full max-w-full flex-col p-6 shadow-[var(--merach-shadow-modal)]',
          isDark ? 'bg-[#111111] text-white' : 'bg-[var(--overlay)] text-[var(--foreground)]',
          PANEL_BASE[side],
          className,
        )}
        style={{ ...(horizontal ? { width: size } : { height: size }), ...style }}
      >
        {(hasTitle || closeable) && (
          <div className="mb-4 flex items-center justify-between gap-3">
            {hasTitle && (
              <h2 id={titleId} className={cn('text-[16px] font-semibold tracking-[-0.02em]', isDark ? 'text-white' : 'text-[var(--foreground)]')}>
                {title}
              </h2>
            )}
            {closeable && (
              <button
                type="button"
                aria-label="关闭抽屉"
                onClick={onClose}
                className={cn(
                  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
                  isDark
                    ? 'bg-white/10 text-white/80 hover:bg-white/18 hover:text-white'
                    : 'bg-[var(--default)] text-[var(--muted)] hover:bg-[var(--default-hover)] hover:text-[var(--foreground)]',
                  !hasTitle && 'ml-auto',
                )}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain text-[14px]', isDark ? 'text-white/90' : 'text-[var(--foreground)]')}>
          {children}
        </div>
        {footer && (
          <div className={cn('mt-4 border-t pt-4', isDark ? 'border-white/12' : 'border-[var(--separator)]')}>{footer}</div>
        )}
      </div>
    </Modal>
  );
};

Drawer.displayName = 'Merach.Drawer';
