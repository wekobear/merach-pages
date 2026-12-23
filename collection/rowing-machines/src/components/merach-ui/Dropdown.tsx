import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { cn, clamp, useControllableState } from './utils';

/* A trigger plus a floating 6px menu panel with mouse and keyboard navigation. */

export type MerachDropdownPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
export type MerachDropdownTrigger = 'click' | 'hover';

export interface MerachDropdownItem {
  /** Unique identity passed to `onSelect`. */
  key: string;
  label: ReactNode;
  /** Leading icon. */
  icon?: ReactNode;
  /** Right-aligned keyboard shortcut hint. */
  shortcut?: string;
  /** @default false */
  disabled?: boolean;
  /** Destructive tone for actions such as delete or sign out. @default false */
  danger?: boolean;
  /** Draws a separator line above this item. @default false */
  divider?: boolean;
}

export interface MerachDropdownProps {
  items: MerachDropdownItem[];
  /** Fired when an enabled item is chosen. */
  onSelect?: (key: string, item: MerachDropdownItem) => void;
  /** @default "bottom-start" */
  placement?: MerachDropdownPlacement;
  /** @default "click" */
  trigger?: MerachDropdownTrigger;
  /** Controlled visibility. */
  open?: boolean;
  /** Request a visibility change (Escape, click outside, selection). */
  onOpenChange?: (open: boolean) => void;
  /** @default false */
  disabled?: boolean;
  /** Trigger element; receives `aria-expanded` and `aria-haspopup`. */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const GAP = 6;
const VIEWPORT_MARGIN = 8;
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export const Dropdown: React.FC<MerachDropdownProps> = ({
  items,
  onSelect,
  placement = 'bottom-start',
  trigger = 'click',
  open: openProp,
  onOpenChange,
  disabled = false,
  children,
  className,
  style,
}) => {
  const [requestedOpen, setOpen] = useControllableState<boolean>({ value: openProp, finalValue: false, onChange: onOpenChange });
  const open = requestedOpen && !disabled;
  useEffect(() => {
    if (disabled && openProp === undefined) setOpen(false);
  }, [disabled, openProp, setOpen]);
  const [active, setActive] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hoverTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [trigger, disabled]);
  const generatedId = useId();

  const enabledIndexes = items.map((item, index) => (item.disabled ? null : index)).filter((i): i is number => i !== null);

  const close = (restoreFocus = false) => {
    window.clearTimeout(hoverTimer.current);
    setOpen(false);
    setActive(null);
    if (restoreFocus) {
      const target = triggerRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? triggerRef.current;
      target?.focus();
    }
  };

  const select = (index: number) => {
    const item = items[index];
    if (disabled || !item || item.disabled) return;
    onSelect?.(item.key, item);
    close(true);
  };

  useLayoutEffect(() => {
    if (!open || (trigger === 'hover' && active === null)) return;
    (active === null ? panelRef.current : itemRefs.current[active] ?? panelRef.current)?.focus();
  }, [open, active, trigger]);

  // Place the panel below or above the trigger and keep it inside the viewport.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    if (!open || !root || !panel) return;
    const position = () => {
      const anchor = root.getBoundingClientRect();
      const viewport = root.ownerDocument.documentElement;
      const width = panel.offsetWidth;
      const preferBelow = placement.startsWith('bottom');
      const spaceBelow = viewport.clientHeight - anchor.bottom - GAP - VIEWPORT_MARGIN;
      const spaceAbove = anchor.top - GAP - VIEWPORT_MARGIN;
      const goBelow = preferBelow ? !(spaceBelow < 120 && spaceAbove > spaceBelow) : spaceAbove < 120 && spaceBelow > spaceAbove;
      panel.dataset.side = goBelow ? 'bottom' : 'top';
      panel.style.maxHeight = `${Math.max(120, Math.min(360, goBelow ? spaceBelow : spaceAbove))}px`;
      const preferred = placement.endsWith('end') ? anchor.right - width : anchor.left;
      panel.style.left = `${clamp(preferred, VIEWPORT_MARGIN, viewport.clientWidth - width - VIEWPORT_MARGIN) - anchor.left}px`;
      panel.style.right = 'auto';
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

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open && !event.defaultPrevented && !event.nativeEvent.isComposing && (openProp === undefined || onOpenChange)) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (disabled || event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(true);
        setActive(event.key === 'ArrowUp' ? enabledIndexes[enabledIndexes.length - 1] ?? null : enabledIndexes[0] ?? null);
      }
      return;
    }
    const current = active ?? -1;
    const position = enabledIndexes.indexOf(current);
    const move = (offset: number) => {
      event.preventDefault();
      const next = enabledIndexes[position < 0 && offset < 0 ? enabledIndexes.length - 1 : (position + offset + enabledIndexes.length) % enabledIndexes.length];
      setActive(next ?? null);
    };
    if (event.key === 'ArrowDown') move(1);
    else if (event.key === 'ArrowUp') move(-1);
    else if (event.key === 'Home') { event.preventDefault(); setActive(enabledIndexes[0] ?? null); }
    else if (event.key === 'End') { event.preventDefault(); setActive(enabledIndexes[enabledIndexes.length - 1] ?? null); }
    else if ((event.key === 'Enter' || event.key === ' ') && active !== null) {
      event.preventDefault();
      select(active);
    }
  };

  const triggerId = isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? children.props.id ?? `${generatedId}-trigger`
    : `${generatedId}-trigger`;
  const triggerElement = isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? cloneElement(children, {
        id: triggerId,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': open ? `${generatedId}-menu` : undefined,
        'aria-disabled': disabled || children.props['aria-disabled'],
      })
    : (
      <button
        type="button"
        id={triggerId}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${generatedId}-menu` : undefined}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--foreground)] hover:border-black/22 dark:hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {children}
      </button>
    );

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-flex', disabled && 'cursor-not-allowed', className)}
      style={style}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (disabled || event.defaultPrevented || (trigger === 'hover' && open && event.detail !== 0)) return;
        if (!triggerRef.current?.contains(event.target as Node)) return;
        if (open) close(true);
        else {
          window.clearTimeout(hoverTimer.current);
          setOpen(true);
          setActive(trigger === 'hover' ? enabledIndexes[0] ?? null : null);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onPointerEnter={(event) => {
        if (trigger !== 'hover' || disabled || event.pointerType === 'touch') return;
        window.clearTimeout(hoverTimer.current);
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (trigger !== 'hover' || disabled || event.pointerType === 'touch') return;
        window.clearTimeout(hoverTimer.current);
        if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
        hoverTimer.current = window.setTimeout(() => {
          if (!panelRef.current?.contains(panelRef.current.ownerDocument.activeElement)) close();
        }, 120);
      }}
    >
      <span ref={triggerRef} tabIndex={-1} className="inline-flex rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]">
        {triggerElement}
      </span>
      <div
        ref={panelRef}
        id={`${generatedId}-menu`}
        role="menu"
        aria-labelledby={triggerId}
        hidden={!open}
        tabIndex={-1}
        data-side="bottom"
        className={cn(
          'absolute top-[calc(100%+6px)] z-40 min-w-full overflow-y-auto rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] p-1 shadow-[var(--merach-shadow-card-hover)]',
          'data-[side=top]:top-auto data-[side=top]:bottom-[calc(100%+6px)]',
          placement.endsWith('end') ? 'right-0' : 'left-0',
        )}
      >
        {items.map((item, index) => (
          <div key={item.key} role="none">
            {item.divider && <div role="separator" className="my-1 h-px bg-[var(--separator)]" />}
            <div
              ref={(element) => { itemRefs.current[index] = element; }}
              role="menuitem"
              tabIndex={-1}
              aria-disabled={item.disabled || undefined}
              data-active={active === index || undefined}
              onClick={() => select(index)}
              onFocus={() => setActive(index)}
              className={cn(
                'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 text-[14px] outline-none transition-colors duration-150',
                item.disabled && 'pointer-events-none opacity-40',
                item.danger
                  ? 'text-[#B71C1C] data-[active]:bg-[#D32F2F]/10 dark:text-[#FF6B66]'
                  : 'text-[var(--foreground)] data-[active]:bg-[var(--default)] hover:bg-[var(--default)]',
              )}
            >
              {item.icon && <span className="flex shrink-0 items-center text-[var(--muted)]" aria-hidden>{item.icon}</span>}
              <span className="flex-1 truncate">{item.label}</span>
              {item.shortcut && (
                <span className="ml-4 shrink-0 text-[12px] text-[var(--muted)] tabular-nums">{item.shortcut}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

Dropdown.displayName = 'Merach.Dropdown';
