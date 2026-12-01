import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Checkbox } from './Checkbox';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Dual-column shuttle selector: 6px panels, 4px checkboxes and move buttons, with per-panel search and select-all. */

export interface MerachTransferItem {
  key: string;
  label: ReactNode;
  description?: ReactNode;
  /** @default false */
  disabled?: boolean;
}

export interface MerachTransferProps extends MerachCommonProps {
  /** Full option set; each side is derived from `targetKeys`. @default [] */
  dataSource?: MerachTransferItem[];
  /** Controlled keys that live on the right-hand (target) panel. */
  targetKeys?: string[];
  /** @default [] */
  defaultTargetKeys?: string[];
  /** Fired after items are moved between panels. */
  onChange?: (nextTargetKeys: string[]) => void;
  /** `[sourceTitle, targetTitle]` @default ["待选列表", "已选列表"] */
  titles?: [string, string];
  /** Renders a search field in each panel header. @default true */
  searchable?: boolean;
  /** @default false */
  disabled?: boolean;
}

const MOVE_BUTTON = cn(
  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] text-[var(--foreground)] transition-colors',
  'hover:border-black/45 hover:bg-black/[0.03] dark:hover:border-white/40 dark:hover:bg-white/[0.06]',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] disabled:cursor-not-allowed disabled:opacity-40',
);

function isText(node: ReactNode): node is string | number {
  return typeof node === 'string' || typeof node === 'number';
}

function matches(item: MerachTransferItem, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  // Non-text labels (icons, nodes) cannot be filtered, so they always stay visible.
  if (!isText(item.label)) return true;
  const haystack = [item.label, item.description].filter(isText).join(' ').toLowerCase();
  return haystack.includes(needle);
}

export const Transfer: React.FC<MerachTransferProps> = ({
  dataSource = [],
  targetKeys: targetKeysProp,
  defaultTargetKeys = [],
  onChange,
  titles = ['待选列表', '已选列表'],
  searchable = true,
  disabled = false,
  className,
  style,
}) => {
  const [targetKeys, setTargetKeys] = useControllableState<string[]>({
    value: targetKeysProp,
    defaultValue: defaultTargetKeys,
    finalValue: [],
    onChange,
  });
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [sourceQuery, setSourceQuery] = useState('');
  const [targetQuery, setTargetQuery] = useState('');

  const targetSet = useMemo(() => new Set(targetKeys), [targetKeys]);
  const checkedSet = useMemo(() => new Set(checkedKeys), [checkedKeys]);
  const sourceItems = dataSource.filter((item) => !targetSet.has(item.key));
  const targetItems = dataSource.filter((item) => targetSet.has(item.key));

  const toggle = (key: string, checked: boolean) =>
    setCheckedKeys((prev) => (checked ? [...prev, key] : prev.filter((k) => k !== key)));

  const toggleAll = (keys: string[], checked: boolean) =>
    setCheckedKeys((prev) => {
      const next = new Set(prev);
      keys.forEach((key) => {
        if (checked) next.add(key);
        else next.delete(key);
      });
      return [...next];
    });

  const move = (keys: string[], toTarget: boolean) => {
    if (keys.length === 0) return;
    setTargetKeys((prev) => (toTarget ? [...prev, ...keys] : prev.filter((k) => !keys.includes(k))));
    setCheckedKeys((prev) => prev.filter((k) => !keys.includes(k)));
  };

  const movableKeys = (items: MerachTransferItem[]) => items
    .filter((item) => !item.disabled && checkedSet.has(item.key))
    .map((item) => item.key);
  const sourceChecked = movableKeys(sourceItems);
  const targetChecked = movableKeys(targetItems);

  return (
    <div
      className={cn(
        'grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]',
        disabled && 'opacity-60',
        className,
      )}
      style={style}
    >
      <TransferPanel
        title={titles[0]}
        items={sourceItems}
        checked={checkedSet}
        onToggle={toggle}
        onToggleAll={toggleAll}
        query={sourceQuery}
        onQueryChange={setSourceQuery}
        searchable={searchable}
        disabled={disabled}
      />
      <div role="group" aria-label="移动选项" className="flex items-center justify-center gap-2 sm:flex-col">
        <button
          type="button"
          aria-label="移入已选列表"
          disabled={disabled || sourceChecked.length === 0}
          onClick={() => move(sourceChecked, true)}
          className={MOVE_BUTTON}
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="移回待选列表"
          disabled={disabled || targetChecked.length === 0}
          onClick={() => move(targetChecked, false)}
          className={MOVE_BUTTON}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <TransferPanel
        title={titles[1]}
        items={targetItems}
        checked={checkedSet}
        onToggle={toggle}
        onToggleAll={toggleAll}
        query={targetQuery}
        onQueryChange={setTargetQuery}
        searchable={searchable}
        disabled={disabled}
      />
    </div>
  );
};

Transfer.displayName = 'Merach.Transfer';

interface TransferPanelProps {
  title: string;
  items: MerachTransferItem[];
  checked: Set<string>;
  onToggle: (key: string, checked: boolean) => void;
  onToggleAll: (keys: string[], checked: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  searchable: boolean;
  disabled: boolean;
}

const TransferPanel: React.FC<TransferPanelProps> = ({
  title,
  items,
  checked,
  onToggle,
  onToggleAll,
  query,
  onQueryChange,
  searchable,
  disabled,
}) => {
  const visible = items.filter((item) => matches(item, query));
  const enabled = visible.filter((item) => !item.disabled);
  const checkedCount = items.filter((item) => checked.has(item.key)).length;
  const allChecked = enabled.length > 0 && enabled.every((item) => checked.has(item.key));
  const someChecked = enabled.some((item) => checked.has(item.key));

  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--surface)]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-[var(--separator)] px-4 py-3">
        <Checkbox
          ariaLabel={`全选${title}`}
          checked={allChecked}
          indeterminate={someChecked && !allChecked}
          disabled={disabled || enabled.length === 0}
          onChange={(next) => onToggleAll(enabled.map((item) => item.key), next)}
        >
          <span className="text-[14px] font-medium leading-none">{title}</span>
        </Checkbox>
        <span className="shrink-0 text-[13px] text-[var(--muted)] tabular-nums">
          {checkedCount}/{items.length}
        </span>
      </header>
      {searchable && (
        <div className="px-3 pt-3">
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="text"
              role="searchbox"
              aria-label={`搜索${title}`}
              placeholder={`搜索${title}`}
              value={query}
              disabled={disabled}
              onChange={(event) => onQueryChange(event.target.value)}
              className={cn(
                'h-8 w-full rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] pr-3 pl-8 text-[13px] text-[var(--foreground)] outline-none transition-[border-color,box-shadow]',
                'placeholder:text-[var(--muted)] hover:border-black/22 dark:hover:border-white/30',
                'focus:border-[#14C3FF] focus:ring-2 focus:ring-[#14C3FF]/20',
                'disabled:cursor-not-allowed disabled:opacity-40',
              )}
            />
          </div>
        </div>
      )}
      <ul
        role="list"
        aria-label={title}
        className="max-h-[320px] flex-1 overflow-y-auto p-2"
      >
        {visible.map((item) => {
          const isChecked = checked.has(item.key);
          const isDisabled = disabled || item.disabled === true;
          return (
            <li
              key={item.key}
              role="listitem"
              className={cn(
                'rounded-[4px] transition-colors [&>label>span:last-child]:min-w-0 [&>label>span:last-child]:flex-1',
                !isDisabled && 'hover:bg-[var(--default)]',
              )}
            >
              <Checkbox
                className="w-full px-2 py-1.5"
                ariaLabel={isText(item.label) ? String(item.label) : undefined}
                checked={isChecked}
                disabled={isDisabled}
                onChange={(next) => onToggle(item.key, next)}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[14px] leading-snug">{item.label}</span>
                  {item.description != null && (
                    <span className="truncate text-[12.5px] leading-snug text-[var(--muted)]">
                      {item.description}
                    </span>
                  )}
                </span>
              </Checkbox>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="px-3 py-8 text-center text-[13px] text-[var(--muted)]">
            {query.trim() ? '无匹配结果' : '暂无数据'}
          </li>
        )}
      </ul>
    </section>
  );
};
