import { useCallback, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Check, ChevronRight, Minus } from 'lucide-react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Expandable hierarchy tree with full `tree` / `treeitem` ARIA semantics and roving tab index. */

export interface MerachTreeNode {
  key: string;
  title: ReactNode;
  icon?: ReactNode;
  /** @default false */
  disabled?: boolean;
  children?: MerachTreeNode[];
}

export interface MerachTreeCheckInfo {
  checked: boolean;
  node: MerachTreeNode;
}

export interface MerachTreeProps extends MerachCommonProps {
  nodes: MerachTreeNode[];
  selectedKeys?: string[];
  /** @default [] */
  defaultSelectedKeys?: string[];
  onSelect?: (keys: string[], node: MerachTreeNode) => void;
  /** Show checkboxes linked across parent/child levels. */
  checkable?: boolean;
  checkedKeys?: string[];
  /** @default [] */
  defaultCheckedKeys?: string[];
  onCheck?: (keys: string[], info: MerachTreeCheckInfo) => void;
  expandedKeys?: string[];
  /** @default [] */
  defaultExpandedKeys?: string[];
  /** @default false */
  defaultExpandAll?: boolean;
  onExpand?: (keys: string[]) => void;
  /** Draw guide lines and leaf dots. */
  showLine?: boolean;
  /** @default "树形列表" */
  ariaLabel?: string;
}

interface RegistryEntry {
  node: MerachTreeNode;
  parentKey?: string;
  children: MerachTreeNode[];
}

type Registry = Map<string, RegistryEntry>;

interface FlatNode {
  node: MerachTreeNode;
  parentKey?: string;
  level: number;
  /** 1-based position among visible siblings. */
  position: number;
  size: number;
  /** Last among the current siblings. */
  isLast: boolean;
  /** For each ancestor level: whether that ancestor is the last of its siblings. */
  ancestorLast: boolean[];
  hasChildren: boolean;
  expanded: boolean;
}

/** Column width of one indent level / switcher, in px. */
const INDENT = 24;

function buildRegistry(nodes: MerachTreeNode[], parentKey: string | undefined, map: Registry): void {
  for (const node of nodes) {
    const children = node.children ?? [];
    map.set(node.key, { node, parentKey, children });
    buildRegistry(children, node.key, map);
  }
}

function collectParentKeys(nodes: MerachTreeNode[], out: string[] = []): string[] {
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      out.push(node.key);
      collectParentKeys(node.children, out);
    }
  }
  return out;
}

function flatten(
  nodes: MerachTreeNode[],
  parentKey: string | undefined,
  level: number,
  ancestorLast: boolean[],
  expandedSet: Set<string>,
  out: FlatNode[],
): void {
  nodes.forEach((node, index) => {
    const hasChildren = (node.children?.length ?? 0) > 0;
    const isLast = index === nodes.length - 1;
    const expanded = hasChildren && expandedSet.has(node.key);
    out.push({ node, parentKey, level, position: index + 1, size: nodes.length, isLast, ancestorLast, hasChildren, expanded });
    if (expanded) flatten(node.children ?? [], node.key, level + 1, [...ancestorLast, isLast], expandedSet, out);
  });
}

/** Parent/child linked check: cascades down to every descendant, then re-derives each ancestor. */
function conductCheck(registry: Registry, key: string, checked: boolean, current: Set<string>): Set<string> {
  const next = new Set(current);
  const apply = (targetKey: string, on: boolean) => { if (on) next.add(targetKey); else next.delete(targetKey); };
  const descend = (targetKey: string) => {
    const record = registry.get(targetKey);
    if (!record || record.node.disabled) return;
    apply(targetKey, checked);
    record.children.forEach((child) => descend(child.key));
  };
  descend(key);
  let ancestor = registry.get(key)?.parentKey;
  while (ancestor !== undefined) {
    const record = registry.get(ancestor);
    if (!record) break;
    if (!record.node.disabled) {
      const enabled = record.children.filter((child) => !child.disabled);
      if (enabled.length) apply(ancestor, enabled.every((child) => next.has(child.key)));
    }
    ancestor = record.parentKey;
  }
  return next;
}

export const Tree: React.FC<MerachTreeProps> = ({
  nodes,
  selectedKeys: selectedKeysProp,
  defaultSelectedKeys = [],
  onSelect,
  checkable = false,
  checkedKeys: checkedKeysProp,
  defaultCheckedKeys = [],
  onCheck,
  expandedKeys: expandedKeysProp,
  defaultExpandedKeys,
  defaultExpandAll = false,
  onExpand,
  showLine = false,
  ariaLabel = '树形列表',
  className,
  style,
}) => {
  const registry = useMemo(() => {
    const map: Registry = new Map();
    buildRegistry(nodes, undefined, map);
    return map;
  }, [nodes]);

  const allParentKeys = useMemo(() => collectParentKeys(nodes), [nodes]);

  const [selectedKeys, setSelectedKeys] = useControllableState<string[]>({
    value: selectedKeysProp,
    defaultValue: defaultSelectedKeys,
    finalValue: [],
  });
  const [checkedKeys, setCheckedKeys] = useControllableState<string[]>({
    value: checkedKeysProp,
    defaultValue: defaultCheckedKeys,
    finalValue: [],
  });
  const [expandedKeys, setExpandedKeys] = useControllableState<string[]>({
    value: expandedKeysProp,
    defaultValue: defaultExpandAll ? allParentKeys : defaultExpandedKeys,
    finalValue: [],
    onChange: onExpand,
  });

  const expandedSet = useMemo(() => new Set(expandedKeys), [expandedKeys]);
  const visible = useMemo(() => {
    const out: FlatNode[] = [];
    flatten(nodes, undefined, 1, [], expandedSet, out);
    return out;
  }, [nodes, expandedSet]);

  const checkedSet = useMemo(() => new Set(checkedKeys), [checkedKeys]);
  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  /** Ancestors of a checked key that are not checked themselves. */
  const indeterminateSet = useMemo(() => {
    const half = new Set<string>();
    for (const key of checkedSet) {
      let ancestor = registry.get(key)?.parentKey;
      while (ancestor !== undefined && !half.has(ancestor)) {
        if (!checkedSet.has(ancestor)) half.add(ancestor);
        ancestor = registry.get(ancestor)?.parentKey;
      }
    }
    return half;
  }, [checkedSet, registry]);

  const [activeKey, setActiveKey] = useState<string | undefined>(visible[0]?.node.key);
  // The active node may be collapsed out of view; fall back to the first visible node.
  const tabbableKey = visible.some((item) => item.node.key === activeKey) ? activeKey : visible[0]?.node.key;
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  const focusKey = useCallback((key: string) => {
    setActiveKey(key);
    itemRefs.current.get(key)?.focus();
  }, []);

  const toggleExpand = (key: string) => {
    if (registry.get(key)?.node.disabled) return;
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return [...next];
    });
  };

  const select = (node: MerachTreeNode) => {
    if (node.disabled) return;
    const next = [node.key];
    setSelectedKeys(next);
    onSelect?.(next, node);
  };

  const check = (node: MerachTreeNode) => {
    if (node.disabled) return;
    const checked = !checkedSet.has(node.key);
    const next = [...conductCheck(registry, node.key, checked, checkedSet)];
    setCheckedKeys(next);
    onCheck?.(next, { checked, node });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, item: FlatNode) => {
    const index = visible.indexOf(item);
    let target: FlatNode | undefined;
    switch (event.key) {
      case 'ArrowDown':
        target = visible[index + 1];
        break;
      case 'ArrowUp':
        target = visible[index - 1];
        break;
      case 'ArrowRight':
        if (item.hasChildren && !item.expanded) toggleExpand(item.node.key);
        else if (item.expanded) target = visible[index + 1];
        break;
      case 'ArrowLeft':
        if (item.expanded) toggleExpand(item.node.key);
        else target = visible.find((candidate) => candidate.node.key === item.parentKey);
        break;
      case 'Home':
        target = visible[0];
        break;
      case 'End':
        target = visible[visible.length - 1];
        break;
      case ' ':
        event.preventDefault();
        if (checkable) check(item.node);
        else select(item.node);
        return;
      case 'Enter':
        event.preventDefault();
        select(item.node);
        return;
      default:
        return;
    }
    event.preventDefault();
    if (target) focusKey(target.node.key);
  };

  return (
    <div
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable="false"
      className={cn('flex flex-col', className)}
      style={style}
    >
      {visible.map((item) => {
        const { node, level } = item;
        const isChecked = checkedSet.has(node.key);
        const isIndeterminate = indeterminateSet.has(node.key);
        const isSelected = selectedSet.has(node.key);
        const parentColumn = item.ancestorLast.length - 1;
        return (
          <div
            key={node.key}
            ref={(element) => {
              if (element) itemRefs.current.set(node.key, element);
              else itemRefs.current.delete(node.key);
            }}
            role="treeitem"
            aria-level={level}
            aria-setsize={item.size}
            aria-posinset={item.position}
            aria-expanded={item.hasChildren ? item.expanded : undefined}
            aria-selected={isSelected}
            aria-checked={checkable ? (isIndeterminate ? 'mixed' : isChecked) : undefined}
            aria-disabled={node.disabled || undefined}
            tabIndex={node.key === tabbableKey ? 0 : -1}
            onClick={() => {
              if (node.disabled) return;
              focusKey(node.key);
              if (checkable) check(node);
              select(node);
            }}
            onFocus={() => setActiveKey(node.key)}
            onKeyDown={(event) => {
              if (!event.defaultPrevented && !event.nativeEvent.isComposing) onKeyDown(event, item);
            }}
            className={cn(
              'group relative flex h-8 cursor-pointer select-none items-center rounded-[4px] pl-1.5 pr-2 text-[14px] text-[var(--foreground)] transition-colors duration-150',
              'hover:bg-[var(--merach-gray-1)] dark:hover:bg-white/5',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#14C3FF]',
              isSelected && 'bg-[var(--merach-gray-1)] dark:bg-white/10',
              node.disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent dark:hover:bg-transparent',
            )}
          >
            {item.ancestorLast.map((ancestorIsLast, depth) => {
              const isParentColumn = depth === parentColumn;
              const drawLine = showLine && (isParentColumn || !ancestorIsLast);
              return (
                <span key={depth} aria-hidden className="relative w-6 shrink-0 self-stretch">
                  {drawLine && (
                    <span
                      className={cn(
                        'absolute left-1/2 w-px -translate-x-1/2 bg-[var(--merach-gray-3)]',
                        isParentColumn && item.isLast ? 'top-0 bottom-1/2' : 'inset-y-0',
                      )}
                    />
                  )}
                </span>
              );
            })}
            {showLine && level > 1 && (
              <span
                aria-hidden
                className="absolute top-1/2 h-px w-[30px] -translate-y-1/2 bg-[var(--merach-gray-3)]"
                style={{ left: (level - 2) * INDENT + 12 }}
              />
            )}
            {item.hasChildren ? (
              <span
                aria-hidden
                onClick={(event) => { event.stopPropagation(); toggleExpand(node.key); }}
                className={cn(
                  'relative flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[var(--muted)] transition-colors duration-150 hover:bg-black/5 dark:hover:bg-white/10',
                  showLine && 'bg-[var(--surface)]',
                )}
              >
                <ChevronRight className={cn('h-4 w-4 transition-transform duration-150 ease-out', item.expanded && 'rotate-90')} />
              </span>
            ) : (
              <span aria-hidden className="relative flex h-6 w-6 shrink-0 items-center justify-center">
                {showLine && <span className="h-1.5 w-1.5 rounded-full border border-[var(--muted)] bg-[var(--surface)]" />}
              </span>
            )}
            {checkable && (
              <span
                aria-hidden
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150',
                  isChecked || isIndeterminate
                    ? 'border-[#0077A8] bg-[#14C3FF] dark:border-[#14C3FF]'
                    : 'border-[var(--merach-gray-3)] bg-[var(--surface)]',
                )}
              >
                {isIndeterminate ? (
                  <Minus className="h-3 w-3 text-[#101820]" strokeWidth={3} />
                ) : isChecked ? (
                  <Check className="h-3 w-3 text-[#101820]" strokeWidth={3.2} />
                ) : null}
              </span>
            )}
            {node.icon && (
              <span aria-hidden className="ml-1.5 flex h-4 w-4 shrink-0 items-center justify-center text-[var(--merach-gray-7)] dark:text-[var(--muted)] [&>svg]:h-4 [&>svg]:w-4">
                {node.icon}
              </span>
            )}
            <span className="ml-1.5 min-w-0 flex-1 truncate">{node.title}</span>
          </div>
        );
      })}
    </div>
  );
};

Tree.displayName = 'Merach.Tree';
