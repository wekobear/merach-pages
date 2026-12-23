import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Checkbox } from './Checkbox';
import { cn, clamp, useControllableState, type MerachSize } from './utils';

/* Tree select with a 4px trigger, a 6px panel and an expandable node list; checkboxes appear in multiple mode. */

export interface MerachTreeSelectNode {
  key: string;
  title: ReactNode;
  /** @default false */
  disabled?: boolean;
  children?: MerachTreeSelectNode[];
}

export interface MerachTreeSelectProps {
  treeData: MerachTreeSelectNode[];
  /** Controlled selection: a string, or an array in multiple mode. */
  value?: string | string[];
  /** @default "" in single mode, [] in multiple mode */
  defaultValue?: string | string[];
  /** Receives the selected value; arrays in multiple mode. */
  onChange?: (value: string | string[]) => void;
  /** Link parent and child checkboxes. @default false */
  multiple?: boolean;
  /** Renders a filter input inside the panel. @default false */
  searchable?: boolean;
  /** Shows a clear glyph when a value is present. @default false */
  clearable?: boolean;
  /** Expand every parent node on mount. @default false */
  defaultExpandAll?: boolean;
  /** @default "请选择" */
  placeholder?: string;
  label?: string;
  /** @default "md" */
  size?: MerachSize;
  /** @default false */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<MerachSize, string> = {
  sm: 'min-h-9 gap-2 px-2.5 text-[13px]',
  md: 'min-h-10 gap-2 px-3 text-[14px]',
  lg: 'min-h-11 gap-2 px-3.5 text-[15px]',
};

const ICON_SIZE: Record<MerachSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-[18px] w-[18px]',
};

const GAP = 6;
const VIEWPORT_MARGIN = 8;

interface Row {
  node: MerachTreeSelectNode;
  depth: number;
  expanded: boolean;
}

const titleText = (node: MerachTreeSelectNode) => (typeof node.title === 'string' ? node.title.toLowerCase() : '');
const parentKeys = (nodes: MerachTreeSelectNode[]): string[] =>
  nodes.flatMap((node) => (node.children?.length ? [node.key, ...parentKeys(node.children)] : []));

const filterTree = (nodes: MerachTreeSelectNode[], query: string): MerachTreeSelectNode[] =>
  nodes.flatMap((node) => {
    const children = node.children ? filterTree(node.children, query) : [];
    return children.length || titleText(node).includes(query) ? [{ ...node, children }] : [];
  });

export const TreeSelect: React.FC<MerachTreeSelectProps> = ({
  treeData,
  value: valueProp,
  defaultValue,
  onChange,
  multiple = false,
  searchable = false,
  clearable = false,
  defaultExpandAll = false,
  placeholder = '请选择',
  label,
  size = 'md',
  disabled = false,
  className,
  style,
}) => {
  const [value, setValue] = useControllableState<string | string[]>({
    value: valueProp,
    defaultValue,
    finalValue: multiple ? [] : '',
    onChange,
  });
  const [requestedOpen, setOpen] = useState(false);
  const open = requestedOpen && !disabled;
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandAll ? parentKeys(treeData) : []));

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const generatedId = useId();
  const listId = `${generatedId}-tree`;

  const keys = Array.isArray(value) ? value : value ? [value] : [];
  const selectedKeys = multiple ? keys : keys.slice(0, 1);
  const selected = new Set(selectedKeys);
  const queryText = query.trim().toLowerCase();

  const descendants = useMemo(() => {
    const map = new Map<string, string[]>();
    const walk = (nodes: MerachTreeSelectNode[]): string[] => nodes.flatMap((node) => {
      const keys = [node.key, ...walk(node.children ?? [])];
      map.set(node.key, keys);
      return keys;
    });
    walk(treeData);
    return map;
  }, [treeData]);

  const nodes = useMemo(() => {
    const map = new Map<string, MerachTreeSelectNode>();
    const walk = (list: MerachTreeSelectNode[]) => list.forEach((node) => {
      map.set(node.key, node);
      walk(node.children ?? []);
    });
    walk(treeData);
    return map;
  }, [treeData]);

  const parents = useMemo(() => {
    const map = new Map<string, MerachTreeSelectNode | undefined>();
    const walk = (list: MerachTreeSelectNode[], parent?: MerachTreeSelectNode) => list.forEach((node) => {
      map.set(node.key, parent);
      walk(node.children ?? [], node);
    });
    walk(treeData);
    return map;
  }, [treeData]);

  const enabledSubtree = (key: string) => (descendants.get(key) ?? [key]).filter((id) => !nodes.get(id)?.disabled);
  const isFullyChecked = (node: MerachTreeSelectNode) => {
    if (node.disabled) return selected.has(node.key);
    const keys = enabledSubtree(node.key);
    return keys.every((key) => selected.has(key));
  };
  const isPartlyChecked = (node: MerachTreeSelectNode) =>
    !node.disabled && !isFullyChecked(node) && enabledSubtree(node.key).some((key) => selected.has(key));
  const reconcileParents = (key: string, next: Set<string>) => {
    let parent = parents.get(key);
    while (parent) {
      if (!parent.disabled) {
        const children = enabledSubtree(parent.key).slice(1);
        if (children.length && children.every((id) => next.has(id))) next.add(parent.key);
        else next.delete(parent.key);
      }
      parent = parents.get(parent.key);
    }
  };
  const titleOf = (key: string) => nodes.get(key)?.title ?? key;

  // Visible rows: the filtered tree flattened depth-first, honouring the expanded set.
  const rows: Row[] = [];
  const walk = (list: MerachTreeSelectNode[], depth: number) => {
    for (const node of list) {
      const hasChildren = !!node.children?.length;
      const isExpanded = !!queryText || expanded.has(node.key);
      rows.push({ node, depth, expanded: isExpanded });
      if (hasChildren && isExpanded) walk(node.children ?? [], depth + 1);
    }
  };
  walk(queryText ? filterTree(treeData, queryText) : treeData, 0);

  // Multiple mode shows only the top-most selected nodes; fully checked parents absorb their children.
  const shownKeys = selectedKeys.filter((key) => {
    const parent = parents.get(key);
    return !parent || !selected.has(parent.key) || !isFullyChecked(parent) || nodes.get(key)?.disabled;
  });

  const close = (restoreFocus = false) => {
    setOpen(false);
    setActive(null);
    setQuery('');
    if (restoreFocus) triggerRef.current?.focus();
  };

  const commit = (keys: string[]) => setValue(multiple ? keys : keys[0] ?? '');

  const toggleExpand = (node: MerachTreeSelectNode) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(node.key)) next.add(node.key);
      return next;
    });
  };

  const choose = (node: MerachTreeSelectNode) => {
    if (node.disabled) return;
    if (!multiple) {
      commit([node.key]);
      close(true);
      return;
    }
    const keys = enabledSubtree(node.key);
    const next = new Set(selected);
    if (isFullyChecked(node)) keys.forEach((key) => next.delete(key));
    else keys.forEach((key) => next.add(key));
    reconcileParents(node.key, next);
    commit([...next]);
    if (searchRef.current) {
      setActive(null);
      searchRef.current.focus();
    }
  };

  useLayoutEffect(() => {
    if (!open) return;
    (active === null ? searchRef.current ?? panelRef.current : rowRefs.current[active])?.focus();
  }, [open, active]);

  // Keep the panel below the trigger, flipping above and clamping to the viewport when needed.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    if (!open || !root || !panel) return;
    const position = () => {
      const anchor = root.getBoundingClientRect();
      const viewport = root.ownerDocument.documentElement;
      const width = panel.offsetWidth;
      const spaceBelow = viewport.clientHeight - anchor.bottom - GAP - VIEWPORT_MARGIN;
      const spaceAbove = anchor.top - GAP - VIEWPORT_MARGIN;
      const flip = spaceBelow < 160 && spaceAbove > spaceBelow;
      panel.dataset.side = flip ? 'top' : 'bottom';
      panel.style.maxHeight = `${Math.max(160, Math.min(360, flip ? spaceAbove : spaceBelow))}px`;
      panel.style.left = `${clamp(anchor.left, VIEWPORT_MARGIN, viewport.clientWidth - width - VIEWPORT_MARGIN) - anchor.left}px`;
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
  }, [open]);

  // Dismiss on outside pointer interaction.
  useEffect(() => {
    if (!open) return;
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close();
    };
    doc.addEventListener('pointerdown', onPointer);
    return () => {
      doc.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open && !event.defaultPrevented && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (disabled || event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (!open) {
      if (event.target !== triggerRef.current) return;
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
        setActive(null);
      }
      return;
    }
    if (event.target instanceof Element && event.target.closest('button, [type=checkbox]')) return;
    const enabled = rows.map((row, index) => (row.node.disabled ? null : index)).filter((i): i is number => i !== null);
    const position = enabled.indexOf(active ?? -1);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const offset = event.key === 'ArrowDown' ? 1 : -1;
      const next = position < 0 && offset < 0 ? enabled.length - 1 : (position + offset + enabled.length) % enabled.length;
      setActive(enabled[next] ?? null);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const row = rows[active ?? -1];
      if (row?.node.children?.length) {
        event.preventDefault();
        setExpanded((prev) => {
          const next = new Set(prev);
          if (event.key === 'ArrowRight') next.add(row.node.key);
          else next.delete(row.node.key);
          return next;
        });
      }
    } else if ((event.key === 'Enter' || (event.key === ' ' && event.target !== searchRef.current)) && active !== null) {
      event.preventDefault();
      const row = rows[active];
      if (row) choose(row.node);
    }
  };

  const hasValue = selectedKeys.length > 0;
  const showClear = clearable && !disabled && hasValue;
  const labelId = `${generatedId}-label`;

  return (
    <div className={cn('w-full', className)} style={style}>
      {label && (
        <div id={labelId} className="mb-1.5 text-[13px] font-medium text-[var(--foreground)]">
          {label}
        </div>
      )}
      <div
        ref={rootRef}
        className="relative"
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <div
          ref={triggerRef}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-haspopup="tree"
          aria-controls={open ? listId : undefined}
          aria-label={label ? undefined : placeholder}
          aria-labelledby={label ? labelId : undefined}
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (disabled) return;
            if (open) close();
            else { setOpen(true); setActive(null); setQuery(''); }
          }}
          className={cn(
            'flex w-full cursor-pointer items-center border border-[var(--merach-gray-3)] bg-[var(--surface)] transition-[border-color,box-shadow] duration-200',
            'rounded-[4px] hover:border-black/22 dark:hover:border-white/30 focus-within:border-[#14C3FF] focus-within:ring-2 focus-within:ring-[#14C3FF]/20',
            SIZE_CLASSES[size],
            disabled && 'cursor-not-allowed opacity-40',
          )}
        >
          <div className="flex max-h-[72px] min-w-0 flex-1 flex-wrap items-center gap-1.5 overflow-y-auto">
            {hasValue ? (
              multiple ? (
                shownKeys.map((key) => (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--default)] py-0.5 pl-2 pr-0.5 text-[12px] font-medium text-[var(--default-foreground)]"
                  >
                    {titleOf(key)}
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`移除 ${typeof titleOf(key) === 'string' ? titleOf(key) : key}`}
                      onPointerDown={(event) => event.preventDefault()}
                      onClick={(event) => {
                        event.stopPropagation();
                        triggerRef.current?.focus();
                        const removeKeys = new Set([key, ...enabledSubtree(key)]);
                        const next = new Set(selectedKeys.filter((id) => !removeKeys.has(id)));
                        reconcileParents(key, next);
                        commit([...next]);
                      }}
                      className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--default-hover)] focus-visible:outline-2 focus-visible:outline-[#14C3FF]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="truncate text-[var(--foreground)]">{titleOf(selectedKeys[0])}</span>
              )
            ) : (
              <span className="truncate text-[var(--muted)]">{placeholder}</span>
            )}
          </div>
          {showClear && (
            <button
              type="button"
              aria-label="清除选择"
              onPointerDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                triggerRef.current?.focus();
                commit([]);
              }}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#14C3FF]"
            >
              <X className={ICON_SIZE[size]} />
            </button>
          )}
          <ChevronDown
            aria-hidden
            className={cn('shrink-0 text-[var(--muted)] transition-transform duration-200 ease-out', ICON_SIZE[size], open && 'rotate-180')}
          />
        </div>

        <div
          ref={panelRef}
          hidden={!open}
          tabIndex={-1}
          data-side="bottom"
          className={cn(
            'absolute left-0 top-[calc(100%+6px)] z-40 flex min-w-full flex-col overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--overlay)] shadow-[var(--merach-shadow-card-hover)]',
            'data-[side=top]:top-auto data-[side=top]:bottom-[calc(100%+6px)]',
          )}
        >
          {searchable && (
            <div className="flex items-center gap-2 border-b border-[var(--separator)] px-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden />
              <input
                ref={searchRef}
                type="text"
                role="searchbox"
                aria-label="搜索选项"
                aria-controls={listId}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(null);
                }}
                placeholder="搜索"
                className="h-10 w-full bg-transparent text-[14px] text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
              />
            </div>
          )}
          <div
            id={listId}
            role="tree"
            aria-multiselectable={multiple || undefined}
            aria-label={label ? undefined : placeholder}
            aria-labelledby={label ? `${generatedId}-label` : undefined}
            className="overflow-y-auto p-1"
          >
            {rows.length === 0 ? (
              <div className="px-3 py-6 text-center text-[13px] text-[var(--muted)]">无匹配选项</div>
            ) : (
              rows.map((row, index) => {
                const { node, depth, expanded: isExpanded } = row;
                const hasChildren = !!node.children?.length;
                const isChecked = multiple ? isFullyChecked(node) : selected.has(node.key);
                const isIndeterminate = multiple && isPartlyChecked(node);
                return (
                  <div
                    key={node.key}
                    ref={(element) => { rowRefs.current[index] = element; }}
                    role="treeitem"
                    tabIndex={-1}
                    aria-level={depth + 1}
                    aria-expanded={hasChildren ? isExpanded : undefined}
                    aria-selected={multiple ? undefined : isChecked}
                    aria-checked={multiple ? (isIndeterminate ? 'mixed' : isChecked) : undefined}
                    aria-disabled={node.disabled || undefined}
                    data-active={active === index || undefined}
                    onFocus={(event) => { if (event.target === event.currentTarget) setActive(index); }}
                    className={cn(
                      'flex min-h-9 cursor-pointer items-center gap-1 rounded-[4px] pr-2.5 text-[14px] outline-none transition-colors duration-150',
                      'text-[var(--foreground)] data-[active]:bg-[var(--default)] hover:bg-[var(--default)]',
                      node.disabled && 'pointer-events-none opacity-40',
                    )}
                    onClick={(event) => {
                      if (!(event.target instanceof Element) || !event.target.closest('label')) choose(node);
                    }}
                    style={{ paddingLeft: 6 + depth * 20 }}
                  >
                    {hasChildren ? (
                      <button
                        type="button"
                        aria-label={isExpanded ? '折叠' : '展开'}
                        tabIndex={-1}
                        disabled={node.disabled}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleExpand(node);
                        }}
                        className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[var(--muted)] hover:bg-[var(--default-hover)]"
                      >
                        <ChevronDown aria-hidden className={cn('h-3.5 w-3.5 transition-transform duration-200 ease-out', !isExpanded && '-rotate-90')} />
                      </button>
                    ) : (
                      <span className="w-5 shrink-0" aria-hidden />
                    )}
                    {multiple && (
                      <Checkbox
                        ariaLabel={typeof node.title === 'string' ? node.title : undefined}
                        checked={isChecked}
                        indeterminate={isIndeterminate}
                        disabled={node.disabled}
                        onChange={() => choose(node)}
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate">{node.title}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

TreeSelect.displayName = 'Merach.TreeSelect';
