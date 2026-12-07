import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cn, clamp, useControllableState } from './utils';

/* A trigger plus an anchored 6px floating card (气泡卡) that holds rich, interactive content. */

export type MerachPopoverPlacement = 'top' | 'bottom' | 'left' | 'right';
export type MerachPopoverTrigger = 'click' | 'hover';

const GAP = 8;
const VIEWPORT_MARGIN = 8;
const HOVER_DELAY = 120;
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const OPPOSITE: Record<MerachPopoverPlacement, MerachPopoverPlacement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

export interface MerachPopoverProps {
  /** Bold heading at the top of the card. */
  title?: ReactNode;
  /** Card body; may hold controls and links. */
  content?: ReactNode;
  /** Preferred side of the trigger; flips to the opposite side when the viewport lacks room. @default "top" */
  placement?: MerachPopoverPlacement;
  /** @default "click" */
  trigger?: MerachPopoverTrigger;
  /** Controlled visibility. */
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  /** Request a visibility change (trigger, Escape, click outside, focus leaving). */
  onOpenChange?: (open: boolean) => void;
  /** Trigger element; receives `id`, `aria-haspopup`, `aria-expanded` and `aria-controls`. */
  children: ReactNode;
  /** Extra classes for the inline trigger wrapper. */
  className?: string;
  /** Inline styles for the trigger wrapper. */
  style?: CSSProperties;
  /** Extra classes for the floating card. */
  panelClassName?: string;
}

export const Popover: React.FC<MerachPopoverProps> = ({
  title,
  content,
  placement = 'top',
  trigger = 'click',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
  style,
  panelClassName,
}) => {
  const [open, setOpen] = useControllableState<boolean>({ value: openProp, defaultValue: defaultOpen, finalValue: false, onChange: onOpenChange });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [trigger]);
  const generatedId = useId();
  const triggerId = isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? children.props.id ?? `${generatedId}-trigger`
    : `${generatedId}-trigger`;
  const panelId = `${generatedId}-panel`;

  const requestFocus = useRef(false);

  const focusTrigger = () => {
    (triggerRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? triggerRef.current)?.focus();
  };

  const close = (restoreFocus = false) => {
    window.clearTimeout(hoverTimer.current);
    setOpen(false);
    if (restoreFocus) focusTrigger();
  };

  // Click-triggered cards take focus so keyboard users can reach the content; hover keeps focus where it is.
  useLayoutEffect(() => {
    if (open && (trigger === 'click' || requestFocus.current)) panelRef.current?.focus({ preventScroll: true });
    requestFocus.current = false;
  }, [open, trigger]);

  // Anchor the card to the trigger, flip when there is no room and keep it inside the viewport.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    if (!open || !root || !panel) return;
    const position = () => {
      const anchor = root.getBoundingClientRect();
      const viewport = root.ownerDocument.documentElement;
      panel.style.maxHeight = panel.style.maxWidth = '';
      const { offsetWidth, offsetHeight } = panel;
      const space: Record<MerachPopoverPlacement, number> = {
        top: anchor.top - GAP - VIEWPORT_MARGIN,
        bottom: viewport.clientHeight - anchor.bottom - GAP - VIEWPORT_MARGIN,
        left: anchor.left - GAP - VIEWPORT_MARGIN,
        right: viewport.clientWidth - anchor.right - GAP - VIEWPORT_MARGIN,
      };
      const needs = placement === 'top' || placement === 'bottom' ? offsetHeight : offsetWidth;
      const side = space[placement] >= needs || space[placement] >= space[OPPOSITE[placement]] ? placement : OPPOSITE[placement];
      panel.dataset.side = side;
      const vertical = side === 'top' || side === 'bottom';
      if (vertical) {
        panel.style.maxHeight = `${Math.max(0, space[side])}px`;
      } else {
        panel.style.maxWidth = `${Math.max(0, space[side])}px`;
        panel.style.maxHeight = `${Math.max(0, viewport.clientHeight - 2 * VIEWPORT_MARGIN)}px`;
      }
      const { offsetWidth: width, offsetHeight: height } = panel;
      if (vertical) {
        const left = clamp(anchor.left + anchor.width / 2 - width / 2, VIEWPORT_MARGIN, viewport.clientWidth - width - VIEWPORT_MARGIN);
        panel.style.left = `${left - anchor.left}px`;
        panel.style.top = side === 'top' ? `${-height - GAP}px` : `${anchor.height + GAP}px`;
      } else {
        const top = clamp(anchor.top + anchor.height / 2 - height / 2, VIEWPORT_MARGIN, viewport.clientHeight - height - VIEWPORT_MARGIN);
        panel.style.top = `${top - anchor.top}px`;
        panel.style.left = side === 'left' ? `${-width - GAP}px` : `${anchor.width + GAP}px`;
      }
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    const view = root.ownerDocument.defaultView;
    view?.addEventListener('resize', position);
    view?.addEventListener('scroll', position, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      view?.removeEventListener('resize', position);
      view?.removeEventListener('scroll', position, true);
    };
  }, [open, placement]);

  // Dismiss on outside pointer interaction.
  useEffect(() => {
    if (!open || (openProp !== undefined && !onOpenChange)) return;
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close();
    };
    doc.addEventListener('pointerdown', onPointer);
    return () => {
      doc.removeEventListener('pointerdown', onPointer);
    };
  }, [open, openProp, onOpenChange]);

  const triggerElement = isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? cloneElement(children, {
        id: children.props.id ?? triggerId,
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-controls': open ? panelId : undefined,
      })
    : (
      <button
        type="button"
        id={triggerId}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--foreground)] hover:border-black/22 dark:hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]"
      >
        {children}
      </button>
    );

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-flex', className)}
      style={style}
      onClick={(event) => {
        if (event.defaultPrevented || !triggerRef.current?.contains(event.target as Node)) return;
        if (trigger === 'hover' && open && event.detail !== 0) return;
        if (open) close(true);
        else {
          requestFocus.current = trigger === 'hover';
          window.clearTimeout(hoverTimer.current);
          setOpen(true);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open && !event.defaultPrevented && !event.nativeEvent.isComposing && (openProp === undefined || onOpenChange)) {
          event.preventDefault();
          event.stopPropagation();
          close(true);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onPointerEnter={(event) => {
        if (trigger !== 'hover' || event.pointerType === 'touch') return;
        window.clearTimeout(hoverTimer.current);
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (trigger !== 'hover' || event.pointerType === 'touch') return;
        window.clearTimeout(hoverTimer.current);
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
        hoverTimer.current = window.setTimeout(() => {
          if (!panelRef.current?.contains(panelRef.current.ownerDocument.activeElement)) close();
        }, HOVER_DELAY);
      }}
    >
      <span ref={triggerRef} tabIndex={-1} className="inline-flex rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]">
        {triggerElement}
      </span>
      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-labelledby={title ? `${generatedId}-title` : triggerId}
        hidden={!open}
        tabIndex={-1}
        data-side={placement}
        className={cn(
          'absolute left-0 top-0 z-40 w-max max-w-[calc(100vw-16px)] overflow-y-auto rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] p-3.5 shadow-[var(--merach-shadow-card-hover)] outline-none',
          panelClassName,
        )}
      >
        {title && (
          <div id={`${generatedId}-title`} className="mb-2 text-[14px] font-semibold leading-[1.4] tracking-[-0.01em] text-[var(--foreground)]">
            {title}
          </div>
        )}
        {content != null && (
          <div className="text-[13px] leading-relaxed text-[var(--merach-gray-7)] dark:text-[var(--muted)]">{content}</div>
        )}
      </div>
    </div>
  );
};

Popover.displayName = 'Merach.Popover';
