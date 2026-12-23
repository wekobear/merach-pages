import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Section rail: 1px neutral track with a crisp 2px marker that overlaps the track by 1px. */

export interface MerachAnchorItem {
  key: string;
  /** Target section id, e.g. `#usage`. Non-hash links navigate normally. */
  href?: string;
  title: ReactNode;
  children?: MerachAnchorItem[];
}

export interface MerachAnchorProps extends MerachCommonProps {
  items: MerachAnchorItem[];
  /** Optional heading rendered above the rail. */
  title?: ReactNode;
  activeKey?: string;
  defaultActiveKey?: string;
  /** Fired when the active key changes by click or scroll. */
  onChange?: (key: string) => void;
  /** Gap kept above the target section when scrolling, in pixels. @default 16 */
  offsetTop?: number;
}

interface Target {
  key: string;
  el: HTMLElement;
}

function flatten(items: MerachAnchorItem[]): MerachAnchorItem[] {
  return items.flatMap((item) => [item, ...(item.children ? flatten(item.children) : [])]);
}

function sectionId(href: string | undefined): string | undefined {
  if (!href?.startsWith('#')) return;
  try {
    return decodeURIComponent(href.slice(1));
  } catch {
    return href.slice(1);
  }
}

export const Anchor: React.FC<MerachAnchorProps> = ({
  items,
  title,
  activeKey,
  defaultActiveKey,
  onChange,
  offsetTop = 16,
  className,
  style,
}) => {
  const [active, setActive] = useControllableState<string>({ value: activeKey, defaultValue: defaultActiveKey, onChange });
  // Key of an in-flight smooth scroll; tracking pauses until the section is reached.
  const lockRef = useRef<string | null>(null);
  const lockTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(lockTimer.current), []);
  const flat = useMemo(() => flatten(items), [items]);

  const syncActive = useCallback(() => {
    const targets = flat
      .map((item): Target | null => {
        const el = document.getElementById(sectionId(item.href) ?? '');
        return el ? { key: item.key, el } : null;
      })
      .filter((target): target is Target => target !== null);
    if (targets.length === 0) return;

    let next = targets[0].key;
    for (const target of targets) {
      if (target.el.getBoundingClientRect().top - offsetTop > 1) break;
      next = target.key;
    }
    const { scrollHeight, clientHeight } = document.documentElement;
    if (scrollHeight > clientHeight && window.innerHeight + window.scrollY >= scrollHeight - 2) {
      next = targets[targets.length - 1].key;
    }
    if (lockRef.current !== null) {
      if (next !== lockRef.current) return;
      lockRef.current = null;
    }
    setActive(next);
  }, [flat, offsetTop, setActive]);

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        syncActive();
      });
    };
    syncActive();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [syncActive]);

  const handleClick = (item: MerachAnchorItem) => (event: MouseEvent<HTMLAnchorElement>) => {
    const id = sectionId(item.href);
    if (!id || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    lockRef.current = item.key;
    window.clearTimeout(lockTimer.current);
    lockTimer.current = window.setTimeout(() => { lockRef.current = null; }, 1000);
    setActive(item.key);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offsetTop, behavior: reducedMotion ? 'instant' : 'smooth' });
  };

  const renderList = (list: MerachAnchorItem[], depth: number) => (
    <ul className="m-0 list-none p-0">
      {list.map((item) => {
        const isActive = item.key === active;
        return (
          <li key={item.key}>
            <a
              href={item.href ?? '#'}
              onClick={handleClick(item)}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'relative block py-1.5 pr-3 text-[13px] leading-5 transition-colors',
                'before:absolute before:-left-px before:inset-y-0.5 before:w-[2px] before:transition-colors',
                'hover:text-[var(--foreground)] hover:before:bg-[var(--merach-gray-5)]',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
                depth === 0 ? 'pl-4' : 'pl-8',
                isActive
                  ? 'font-medium text-[var(--foreground)] before:bg-black dark:before:bg-[#14C3FF]'
                  : 'text-[var(--merach-gray-7)] dark:text-[var(--muted)]',
              )}
            >
              {item.title}
            </a>
            {item.children && item.children.length > 0 && renderList(item.children, depth + 1)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <nav aria-label="页面章节导航" className={cn('text-[13px]', className)} style={style}>
      {title && <div className="mb-2 pl-4 font-semibold text-[var(--foreground)]">{title}</div>}
      <div className="border-l border-[var(--merach-gray-3)]">{renderList(items, 0)}</div>
    </nav>
  );
};

Anchor.displayName = 'Merach.Anchor';
