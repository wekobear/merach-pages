import { useEffect, useId, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn, useControllableState } from './utils';

/* Homepage navigation. Vertical menus highlight the active item with a 4px black block (inverted in dark mode); horizontal menus use a bottom bar. */

export type MerachMenuMode = 'vertical' | 'horizontal';

export interface MerachMenuItem {
  /** Unique key of the item. */
  key: string;
  /** Text or node shown inside the item. */
  label: ReactNode;
  /** Leading icon. */
  icon?: ReactNode;
  /** Small count or label on the trailing edge. */
  badge?: ReactNode;
  /** @default false */
  disabled?: boolean;
  /** Nested items. Vertical menus expand inline; horizontal menus open a floating panel. */
  children?: MerachMenuItem[];
}

export interface MerachMenuProps {
  /** @default "vertical" */
  mode?: MerachMenuMode;
  items: MerachMenuItem[];
  /** Controlled selected key. */
  selectedKey?: string;
  /** @default undefined */
  defaultSelectedKey?: string;
  onSelect?: (key: string, item: MerachMenuItem) => void;
  /** Controlled open submenu keys. */
  openKeys?: string[];
  /** @default [] */
  defaultOpenKeys?: string[];
  onOpenChange?: (openKeys: string[]) => void;
  /** Vertical only: collapse to an icon rail.
   * @default false */
  collapsed?: boolean;
  /** Midnight (#111111) navigation surface with an inverted active state.
   * @default false */
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface Tone {
  item: string;
  branch: string;
  active: string;
  badge: string;
  activeBadge: string;
  bar: string;
}

const TONES = {
  light: {
    item: 'text-[var(--foreground)] hover:bg-[var(--default)]',
    branch: 'font-semibold',
    // 官网标准实心黑 — 暗色模式反白（21:1 AAA）
    active: 'bg-black text-white dark:bg-white dark:text-black',
    badge: 'bg-[#14C3FF]/12 text-[#006B99] dark:text-[#14C3FF]',
    activeBadge: 'bg-white/20 text-inherit',
    bar: 'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-black dark:after:bg-white',
  },
  dark: {
    item: 'text-white/72 hover:bg-white/8 hover:text-white',
    branch: 'text-white',
    active: 'bg-white text-[#111111]',
    badge: 'bg-white/15 text-white',
    activeBadge: 'bg-[#111111]/15 text-inherit',
    bar: 'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-white',
  },
} satisfies Record<'light' | 'dark', Tone>;

const ITEM =
  'relative flex w-full items-center gap-2.5 rounded-[4px] text-left text-[14px] font-medium leading-[1.3] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] disabled:pointer-events-none disabled:opacity-40';

function findItem(items: MerachMenuItem[], key: string): MerachMenuItem | undefined {
  for (const item of items) {
    if (item.key === key) return item;
    if (item.children) {
      const hit = findItem(item.children, key);
      if (hit) return hit;
    }
  }
  return undefined;
}

function containsKey(items: MerachMenuItem[], key: string | undefined): boolean {
  return items.some((item) => item.key === key || (item.children ? containsKey(item.children, key) : false));
}

export const Menu: React.FC<MerachMenuProps> = ({
  mode = 'vertical',
  items,
  selectedKey,
  defaultSelectedKey,
  onSelect,
  openKeys,
  defaultOpenKeys = [],
  onOpenChange,
  collapsed = false,
  dark = false,
  className,
  style,
}) => {
  const isHorizontal = mode === 'horizontal';
  const isCollapsed = collapsed && !isHorizontal;
  const rootRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const [active, setActive] = useControllableState<string>({
    value: selectedKey,
    defaultValue: defaultSelectedKey,
    onChange: (key) => {
      const item = findItem(items, key);
      if (item) onSelect?.(key, item);
    },
  });
  const [opened, setOpened] = useControllableState<string[]>({
    value: openKeys,
    defaultValue: defaultOpenKeys,
    finalValue: [],
    onChange: onOpenChange,
  });
  const floatingOpen = isHorizontal && opened.length > 0;

  // Horizontal submenus are floating panels: close on Escape or click outside.
  useEffect(() => {
    if (!floatingOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpened([]);
    };
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    doc.addEventListener('pointerdown', onPointerDown);
    return () => doc.removeEventListener('pointerdown', onPointerDown);
  }, [floatingOpen, setOpened]);

  const toggle = (key: string) =>
    setOpened((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const choose = (item: MerachMenuItem) => {
    if (item.children?.length) {
      toggle(item.key);
      return;
    }
    setActive(item.key);
    if (isHorizontal) setOpened([]);
  };

  const renderItems = (list: MerachMenuItem[], depth: number) =>
    list.map((item) => {
      const children = item.children ?? [];
      const hasChildren = children.length > 0;
      const isActive = item.key === active;
      const branchActive = !isActive && hasChildren && containsKey(children, active);
      const isOpen = opened.includes(item.key);
      const tone = dark ? TONES.dark : TONES.light;
      const text = typeof item.label === 'string' ? item.label : undefined;
      return (
        <li key={item.key} role="none" className={cn('relative', depth > 0 && 'pl-4')}>
          <button
            type="button"
            role="menuitem"
            data-key={item.key}
            disabled={item.disabled}
            title={isCollapsed ? text : undefined}
            aria-label={isCollapsed ? text ?? item.key : undefined}
            aria-current={isActive ? 'page' : undefined}
            aria-haspopup={hasChildren && !isCollapsed ? 'menu' : undefined}
            aria-expanded={hasChildren && !isCollapsed ? isOpen : undefined}
            aria-controls={hasChildren && isOpen && !isCollapsed ? `${id}-${encodeURIComponent(item.key)}` : undefined}
            className={cn(
              ITEM,
              isHorizontal ? 'h-10 px-3' : isCollapsed ? 'h-10 justify-center px-0' : 'min-h-10 px-3 py-2',
              isActive ? tone.active : cn(tone.item, branchActive && tone.branch),
              isHorizontal && (isActive || branchActive) && tone.bar,
            )}
            onClick={(event) => {
              if (isHorizontal && !hasChildren && depth > 0) {
                event.currentTarget.closest('ul')?.parentElement?.querySelector('button')?.focus();
              }
              choose(item);
            }}
          >
            {item.icon && (
              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden>
                {item.icon}
              </span>
            )}
            {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
            {!isCollapsed && item.badge != null && (
              <span
                className={cn(
                  'ml-auto shrink-0 rounded-[4px] px-1.5 py-px text-[11px] font-semibold leading-4 tabular-nums',
                  isActive ? tone.activeBadge : tone.badge,
                )}
              >
                {item.badge}
              </span>
            )}
            {hasChildren && !isCollapsed && (
              isHorizontal ? (
                <ChevronDown
                  className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out', isOpen && 'rotate-180')}
                  aria-hidden
                />
              ) : (
                <ChevronRight
                  className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out', isOpen && 'rotate-90')}
                  aria-hidden
                />
              )
            )}
          </button>
          {hasChildren && isOpen && !isCollapsed && (
            isHorizontal ? (
              <ul
                id={`${id}-${encodeURIComponent(item.key)}`}
                role="menu"
                className={cn(
                  'absolute left-0 top-full z-50 mt-1.5 min-w-[180px] rounded-[6px] border p-1 shadow-[var(--merach-shadow-card-hover)]',
                  dark ? 'border-white/15 bg-[#111111] text-white' : 'border-[var(--merach-gray-3)] bg-[var(--overlay)]',
                )}
              >
                {renderItems(children, depth + 1)}
              </ul>
            ) : (
              <ul id={`${id}-${encodeURIComponent(item.key)}`} role="menu" className="mt-0.5 flex flex-col gap-0.5">
                {renderItems(children, depth + 1)}
              </ul>
            )
          )}
        </li>
      );
    });

  return (
    <ul
      ref={rootRef}
      role="menu"
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const button = event.target instanceof Element ? event.target.closest('button[role="menuitem"]') : null;
        const menu = button?.closest('ul');
        if (!button || !menu) return;
        const submenu = button.nextElementSibling;
        const parent = menu === event.currentTarget ? null : menu.parentElement?.querySelector('button');
        if (event.key === 'Escape' && (parent || button.getAttribute('aria-expanded') === 'true')) {
          const opener = parent ?? button;
          const key = opener.getAttribute('data-key');
          if (key === null) return;
          event.preventDefault();
          event.stopPropagation();
          setOpened((previous) => previous.filter((item) => item !== key));
          (opener as HTMLElement).focus();
          return;
        }
        const siblings = [...menu.querySelectorAll<HTMLButtonElement>(':scope > li > button:not(:disabled)')];
        const horizontal = isHorizontal && menu === event.currentTarget;
        const forward = horizontal ? 'ArrowRight' : 'ArrowDown';
        const backward = horizontal ? 'ArrowLeft' : 'ArrowUp';
        const index = siblings.indexOf(button as HTMLButtonElement);
        let target: HTMLButtonElement | undefined;
        if (event.key === 'Home') target = siblings[0];
        else if (event.key === 'End') target = siblings.at(-1);
        else if (event.key === forward) target = siblings[(index + 1) % siblings.length];
        else if (event.key === backward) target = siblings[(index - 1 + siblings.length) % siblings.length];
        else if (event.key === (horizontal ? 'ArrowDown' : 'ArrowRight')) {
          target = submenu?.querySelector<HTMLButtonElement>('button:not(:disabled)') ?? undefined;
          if (!target && button.getAttribute('aria-expanded') === 'false') {
            event.preventDefault();
            (button as HTMLButtonElement).click();
          }
        } else if (event.key === 'ArrowLeft' && parent instanceof HTMLButtonElement) target = parent;
        if (target) {
          event.preventDefault();
          target.focus();
        }
      }}
      aria-orientation={isHorizontal ? 'horizontal' : 'vertical'}
      className={cn(
        'm-0 list-none p-0',
        isHorizontal ? 'flex items-center gap-1' : 'flex w-full flex-col gap-0.5',
        isCollapsed && 'w-14',
        dark && 'bg-[#111111] p-2',
        className,
      )}
      style={style}
    >
      {renderItems(items, 0)}
    </ul>
  );
};

Menu.displayName = 'Merach.Menu';
