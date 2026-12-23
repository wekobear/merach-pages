import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { clamp, cn, type MerachCommonProps } from './utils';

export type MerachTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface MerachTooltipProps extends MerachCommonProps {
  content: ReactNode;
  /** @default "top" */
  placement?: MerachTooltipPlacement;
  /**
   * Controlled visibility; when omitted the tooltip follows hover/focus.
   * @default hover or focus in uncontrolled mode
   */
  open?: boolean;
  /** Request dismissal of a controlled tooltip on Escape. */
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
const FOCUSABLE = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex], [contenteditable="true"]';
const GAP = 8;

export const Tooltip: React.FC<MerachTooltipProps> = ({
  content,
  placement = 'top',
  open: openProp,
  onOpenChange,
  children,
  className,
  style,
}) => {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const floatingRef = useRef<HTMLSpanElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();
  const open = openProp ?? ((hovered || focused) && !dismissed);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (node) => node.tabIndex >= 0 && !node.matches(':disabled') && !floatingRef.current?.contains(node),
    );
    if (!targets.length) {
      root.tabIndex = 0;
      targets.push(root);
    }
    for (const node of targets) {
      const previous = node.getAttribute('aria-describedby');
      node.setAttribute('aria-describedby', previous ? `${previous} ${tooltipId}` : tooltipId);
    }
    return () => {
      root.removeAttribute('tabindex');
      for (const node of targets) {
        const remaining = node.getAttribute('aria-describedby')?.split(/\s+/).filter((id) => id && id !== tooltipId);
        if (remaining?.length) node.setAttribute('aria-describedby', remaining.join(' '));
        else node.removeAttribute('aria-describedby');
      }
    };
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const floating = floatingRef.current;
    const bubble = bubbleRef.current;
    if (!open || !root || !floating || !bubble) return;
    const win = root.ownerDocument.defaultView;
    if (!win) return;

    const position = () => {
      const anchor = root.getBoundingClientRect();
      const viewport = root.ownerDocument.documentElement;
      const width = bubble.offsetWidth;
      const height = bubble.offsetHeight;
      const space = {
        top: anchor.top,
        bottom: viewport.clientHeight - anchor.bottom,
        left: anchor.left,
        right: viewport.clientWidth - anchor.right,
      };
      const opposite = OPPOSITE[placement];
      const needed = (placement === 'top' || placement === 'bottom' ? height : width) + GAP * 2;
      const side = space[placement] < needed && space[opposite] > space[placement] ? opposite : placement;
      const centerX = anchor.left + anchor.width / 2;
      const centerY = anchor.top + anchor.height / 2;
      let x = centerX - width / 2;
      let y = centerY - height / 2;
      if (side === 'top') y = anchor.top - height - GAP;
      if (side === 'bottom') y = anchor.bottom + GAP;
      if (side === 'left') x = anchor.left - width - GAP;
      if (side === 'right') x = anchor.right + GAP;
      x = clamp(x, GAP, Math.max(GAP, viewport.clientWidth - width - GAP));
      y = clamp(y, GAP, Math.max(GAP, viewport.clientHeight - height - GAP));

      floating.dataset.side = side;
      floating.style.left = `${x - anchor.left - (side === 'right' ? GAP : 0)}px`;
      floating.style.top = `${y - anchor.top - (side === 'bottom' ? GAP : 0)}px`;
      bubble.style.setProperty('--arrow-x', `${clamp(centerX - x, GAP, Math.max(GAP, width - GAP))}px`);
      bubble.style.setProperty('--arrow-y', `${clamp(centerY - y, GAP, Math.max(GAP, height - GAP))}px`);
    };

    position();
    const observer = new ResizeObserver(position);
    observer.observe(root);
    observer.observe(bubble);
    win.addEventListener('resize', position);
    root.ownerDocument.addEventListener('scroll', position, true);
    return () => {
      observer.disconnect();
      win.removeEventListener('resize', position);
      root.ownerDocument.removeEventListener('scroll', position, true);
    };
  }, [open, placement]);

  useEffect(() => {
    const doc = rootRef.current?.ownerDocument;
    if (!doc || !open || (openProp !== undefined && !onOpenChange)) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // A tooltip outside the active modal must not intercept its Escape key.
      const modal = doc.activeElement?.closest('dialog:modal');
      if (modal && !modal.contains(rootRef.current)) return;
      event.preventDefault();
      setDismissed(true);
      onOpenChange?.(false);
    };
    doc.addEventListener('keydown', dismiss);
    return () => doc.removeEventListener('keydown', dismiss);
  }, [open, openProp, onOpenChange]);

  return (
    <span
      ref={rootRef}
      className={cn('relative inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]', className)}
      style={style}
      onPointerEnter={(event) => {
        if (event.pointerType === 'touch') return;
        setDismissed(false);
        setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        setDismissed(false);
        setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {children}
      <span
        ref={floatingRef}
        hidden={!open}
        className="group absolute z-40 w-max data-[side=top]:pb-2 data-[side=bottom]:pt-2 data-[side=left]:pr-2 data-[side=right]:pl-2"
      >
        <span
          ref={bubbleRef}
          role="tooltip"
          id={tooltipId}
          className="relative block max-w-[min(240px,calc(100vw-16px))] rounded-[4px] bg-black px-2.5 py-1.5 text-center text-[12px] font-medium leading-snug text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)] [overflow-wrap:anywhere] dark:bg-white dark:text-black"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute size-2 rotate-45 rounded-[2px] bg-inherit group-data-[side=top]:-bottom-1 group-data-[side=bottom]:-top-1 group-data-[side=top]:left-[var(--arrow-x)] group-data-[side=bottom]:left-[var(--arrow-x)] group-data-[side=top]:-translate-x-1/2 group-data-[side=bottom]:-translate-x-1/2 group-data-[side=left]:-right-1 group-data-[side=right]:-left-1 group-data-[side=left]:top-[var(--arrow-y)] group-data-[side=right]:top-[var(--arrow-y)] group-data-[side=left]:-translate-y-1/2 group-data-[side=right]:-translate-y-1/2"
          />
          {content}
        </span>
      </span>
    </span>
  );
};

Tooltip.displayName = 'Merach.Tooltip';
