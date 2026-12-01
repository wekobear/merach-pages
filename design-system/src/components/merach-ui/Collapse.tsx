import { useId, useLayoutEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

export interface MerachCollapseItem {
  key: string;
  title: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
  /** Accessory beside the header button. */
  extra?: React.ReactNode;
}

export interface MerachCollapseProps extends MerachCommonProps {
  items: MerachCollapseItem[];
  /**
   * Only one panel can be open at a time.
   * @default false
   */
  accordion?: boolean;
  /** @default [] */
  defaultActiveKeys?: string[];
  activeKeys?: string[];
  onChange?: (keys: string[]) => void;
}

export const Collapse: React.FC<MerachCollapseProps> = ({
  items,
  accordion = false,
  defaultActiveKeys = [],
  activeKeys: activeKeysProp,
  onChange,
  className,
  style,
}) => {
  const [activeKeys, setActiveKeys] = useControllableState<string[]>({
    value: activeKeysProp,
    defaultValue: defaultActiveKeys,
    finalValue: [],
    onChange,
  });

  const availableKeys = new Set(items.map((item) => item.key));
  const visibleKeys = (keys: string[]) => {
    const available = [...new Set(keys.filter((key) => availableKeys.has(key)))];
    return accordion ? available.slice(0, 1) : available;
  };
  const openKeys = visibleKeys(activeKeys);
  const toggle = (key: string) => {
    setActiveKeys((previous) => {
      const visible = visibleKeys(previous);
      if (visible.includes(key)) return visible.filter((item) => item !== key);
      return accordion ? [key] : [...visible, key];
    });
  };

  return (
    <div className={cn('w-full', className)} style={style}>
      {items.map((item) => (
        <CollapsePanel
          key={item.key}
          item={item}
          open={openKeys.includes(item.key)}
          onToggle={() => toggle(item.key)}
        />
      ))}
    </div>
  );
};

function CollapsePanel({ item, open, onToggle }: { item: MerachCollapseItem; open: boolean; onToggle: () => void }) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open && panel?.contains(panel.ownerDocument.activeElement)) buttonRef.current?.focus();
  }, [open]);

  return (
    <div className="border-b border-[var(--separator)] last:border-b-0">
      <div className="flex items-center gap-2">
        <button
          ref={buttonRef}
          id={`${id}-trigger`}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          disabled={item.disabled}
          onClick={onToggle}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded-[4px] py-3.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="text-[14px] font-medium text-[var(--foreground)]">{item.title}</span>
          <ChevronDown
            aria-hidden
            className={cn(
              'h-4 w-4 shrink-0 text-[var(--muted)] motion-safe:transition-transform motion-safe:duration-200',
              open && 'rotate-180',
            )}
          />
        </button>
        {item.extra != null && <div className="shrink-0">{item.extra}</div>}
      </div>
      <div
        ref={panelRef}
        id={`${id}-panel`}
        inert={!open}
        aria-hidden={!open || undefined}
        className={cn(
          'grid motion-safe:transition-[grid-template-rows] motion-safe:duration-250 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-4 text-[13.5px] leading-relaxed text-[var(--muted)]">{item.content}</div>
        </div>
      </div>
    </div>
  );
}

Collapse.displayName = 'Merach.Collapse';
