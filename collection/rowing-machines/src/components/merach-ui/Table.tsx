import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, LoaderCircle } from 'lucide-react';
import { Checkbox } from './Checkbox';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Clean data table: 6px wrapper, optional striping / borders / row selection, chevron sorting and horizontal scroll safety. */

export type MerachTableAlign = 'left' | 'center' | 'right';
export type MerachTableSortOrder = 'asc' | 'desc';

export interface MerachTableColumn<T extends Record<string, unknown>> {
  /** Unique column identity; also the data field used when `dataIndex` is omitted. */
  key: string;
  title: ReactNode;
  dataIndex?: keyof T;
  /** @default "left" */
  align?: MerachTableAlign;
  width?: number | string;
  /** Enables header click-to-sort (asc → desc → unsorted). @default false */
  sortable?: boolean;
  /** Custom cell renderer. */
  render?: (value: unknown, record: T, index: number) => ReactNode;
}

export interface MerachTableProps<T extends Record<string, unknown>> extends MerachCommonProps {
  columns: Array<MerachTableColumn<T>>;
  dataSource: T[];
  /** Field or getter that yields a unique key per row. */
  rowKey: keyof T | ((record: T) => string);
  /** @default false */
  striped?: boolean;
  /** Outer border plus vertical cell dividers. @default false */
  bordered?: boolean;
  /** Tighter cell padding. @default false */
  compact?: boolean;
  /** Leading checkbox column with select-all. @default false */
  selectable?: boolean;
  /** Controlled selection (requires `selectable`). */
  selectedRowKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Spinner overlay over the body. @default false */
  loading?: boolean;
  /** @default "暂无数据" */
  emptyText?: ReactNode;
}

const ALIGN_CLASSES: Record<MerachTableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right tabular-nums',
};

function readValue<T extends Record<string, unknown>>(record: T, column: MerachTableColumn<T>): unknown {
  return record[column.dataIndex ?? column.key];
}

/** Plain cell content: primitives render as text; objects need a column `render`. */
function toNode(value: unknown): ReactNode {
  if (value == null || typeof value === 'object' || typeof value === 'function') return null;
  return typeof value === 'bigint' ? value.toString() : (value as string | number | boolean);
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
}

export function Table<T extends Record<string, unknown>>({
  columns,
  dataSource,
  rowKey,
  striped = false,
  bordered = false,
  compact = false,
  selectable = false,
  selectedRowKeys,
  onSelectionChange,
  loading = false,
  emptyText = '暂无数据',
  className,
  style,
}: MerachTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; order: MerachTableSortOrder } | null>(null);
  const [selectedKeys, setSelectedKeys] = useControllableState<string[]>({
    value: selectedRowKeys,
    finalValue: [],
    onChange: onSelectionChange,
  });

  const getRowKey = typeof rowKey === 'function' ? rowKey : (record: T) => String(record[rowKey]);
  const cellPadding = compact ? 'px-3 py-2' : 'px-4 py-3';
  const dividerClasses = cn('border-b border-[var(--separator)]', bordered && 'border-r last:border-r-0');

  const rows = useMemo(() => {
    if (!sort) return dataSource;
    const column = columns.find((col) => col.key === sort.key);
    if (!column?.sortable) return dataSource;
    const direction = sort.order === 'desc' ? -1 : 1;
    return [...dataSource].sort((a, b) => direction * compareValues(readValue(a, column), readValue(b, column)));
  }, [dataSource, columns, sort]);

  const allKeys = rows.map(getRowKey);
  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const selectedCount = allKeys.filter((key) => selectedSet.has(key)).length;
  const allChecked = allKeys.length > 0 && selectedCount === allKeys.length;
  const someChecked = selectedCount > 0 && !allChecked;

  const toggleSort = (column: MerachTableColumn<T>) => {
    if (!column.sortable) return;
    setSort((prev) => {
      if (!prev || prev.key !== column.key) return { key: column.key, order: 'asc' };
      return prev.order === 'asc' ? { key: column.key, order: 'desc' } : null;
    });
  };

  const toggleRow = (key: string, checked: boolean) =>
    setSelectedKeys((prev) => (checked ? [...prev, key] : prev.filter((k) => k !== key)));

  const toggleAll = (checked: boolean) =>
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      allKeys.forEach((key) => {
        if (checked) next.add(key);
        else next.delete(key);
      });
      return [...next];
    });

  const columnCount = Math.max(1, columns.length + (selectable ? 1 : 0));

  return (
    <div
      aria-busy={loading || undefined}
      className={cn(
        'relative w-full rounded-[6px] bg-[var(--surface)]',
        bordered && 'border border-[var(--merach-gray-3)]',
        className,
      )}
      style={style}
    >
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-[14px]">
          <thead className="bg-[var(--merach-gray-1)] dark:bg-white/[0.04]">
            <tr>
              {selectable && (
                <th scope="col" className={cn('w-11', cellPadding, dividerClasses, 'border-[var(--merach-gray-3)]')}>
                  <Checkbox
                    ariaLabel="全选"
                    checked={allChecked}
                    indeterminate={someChecked}
                    disabled={allKeys.length === 0}
                    onChange={toggleAll}
                  />
                </th>
              )}
              {columns.map((column) => {
                const align = column.align ?? 'left';
                const active = column.sortable && sort?.key === column.key;
                const SortIcon = !active ? ChevronsUpDown : sort?.order === 'asc' ? ChevronUp : ChevronDown;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      column.sortable
                        ? active
                          ? sort?.order === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                        : undefined
                    }
                    style={{ width: column.width }}
                    className={cn(
                      'whitespace-nowrap text-[13px] font-medium text-[var(--merach-gray-7)] dark:text-[var(--muted)]',
                      cellPadding,
                      ALIGN_CLASSES[align],
                      dividerClasses,
                      'border-[var(--merach-gray-3)]',
                    )}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column)}
                        title={`${active ? (sort?.order === 'asc' ? '升序' : '降序') : '未排序'}，点击切换排序`}
                        className={cn(
                          'inline-flex cursor-pointer items-center gap-1 rounded-[4px] transition-colors hover:text-[var(--foreground)]',
                          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
                          align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        {column.title}
                        <SortIcon
                          aria-hidden
                          className={cn('h-3.5 w-3.5', active ? 'text-[var(--foreground)]' : 'text-[var(--muted)]')}
                        />
                      </button>
                    ) : (
                      column.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount} className="px-4 py-10 text-center text-[13px] text-[var(--muted)]">
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((record, index) => {
                const key = getRowKey(record);
                const isSelected = selectable && selectedSet.has(key);
                return (
                  <tr
                    key={key}
                    className={cn(
                      'transition-colors hover:bg-[var(--default)]',
                      striped && !isSelected && index % 2 === 1 && 'bg-[var(--merach-gray-1)] dark:bg-white/[0.02]',
                      isSelected && 'bg-[var(--default)]',
                    )}
                  >
                    {selectable && (
                      <td className={cn('align-middle', cellPadding, dividerClasses)}>
                        <Checkbox
                          ariaLabel={`选择第 ${index + 1} 行`}
                          checked={isSelected}
                          onChange={(checked) => toggleRow(key, checked)}
                        />
                      </td>
                    )}
                    {columns.map((column) => {
                      const value = readValue(record, column);
                      return (
                        <td
                          key={column.key}
                          className={cn('align-middle text-[var(--foreground)]', cellPadding, ALIGN_CLASSES[column.align ?? 'left'], dividerClasses)}
                        >
                          {column.render ? column.render(value, record, index) : toNode(value)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 flex items-center justify-center bg-[var(--surface)]/60"
        >
          <LoaderCircle className="h-5 w-5 text-[var(--foreground)] motion-safe:animate-spin" aria-hidden />
          <span className="sr-only">加载中</span>
        </div>
      )}
    </div>
  );
}

Table.displayName = 'Merach.Table';
