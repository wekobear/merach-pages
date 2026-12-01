import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clamp, cn, finiteOr, useControllableState, type MerachCommonProps } from './utils';

/* Page navigation with capped page ranges and optional total count. */

export interface MerachPaginationProps extends MerachCommonProps {
  total: number;
  /** @default 10 */
  pageSize?: number;
  current?: number;
  /** @default 1 */
  defaultCurrent?: number;
  onChange?: (page: number) => void;
  /**
   * Show the `共 n 条` total readout.
   * @default false
   */
  showTotal?: boolean;
  /** @default false */
  disabled?: boolean;
}

function buildPages(current: number, pageCount: number): Array<number | 'ellipsis'> {
  const pages: Array<number | 'ellipsis'> = [];
  const windowSize = 5;
  if (pageCount <= windowSize + 2) {
    for (let i = 1; i <= pageCount; i++) pages.push(i);
    return pages;
  }
  pages.push(1);
  const start = Math.max(2, current - 1);
  const end = Math.min(pageCount - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < pageCount - 1) pages.push('ellipsis');
  pages.push(pageCount);
  return pages;
}

export const Pagination: React.FC<MerachPaginationProps> = ({
  total,
  pageSize = 10,
  current: currentProp,
  defaultCurrent = 1,
  onChange,
  showTotal = false,
  disabled = false,
  className,
  style,
}) => {
  const itemCount = clamp(Math.floor(finiteOr(total, 0)), 0, Number.MAX_SAFE_INTEGER);
  const pageCount = Math.max(1, Math.ceil(itemCount / Math.max(1, Math.floor(finiteOr(pageSize, 10)))));
  const toPage = (page: number) => clamp(Math.trunc(finiteOr(page, 1)), 1, pageCount);
  const [storedPage, setCurrent] = useControllableState<number>({
    value: currentProp,
    defaultValue: toPage(defaultCurrent),
    finalValue: 1,
    onChange,
  });

  const current = toPage(storedPage);
  const go = (page: number) => {
    if (disabled) return;
    const clamped = toPage(page);
    if (clamped !== current) setCurrent(clamped);
  };

  const navBtn = (dir: 'prev' | 'next', disabledBtn: boolean, label: string) => (
    <button
      type="button"
      aria-label={label}
      disabled={disabledBtn || disabled}
      onClick={() => go(dir === 'prev' ? current - 1 : current + 1)}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-[4px] text-[var(--muted)] transition-colors',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF]',
        disabledBtn || disabled ? 'cursor-not-allowed opacity-35' : 'cursor-pointer hover:bg-[var(--default)] hover:text-[var(--foreground)]',
      )}
    >
      {dir === 'prev' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
    </button>
  );

  return (
    <nav aria-label="分页" className={cn('flex w-fit max-w-full flex-wrap items-center gap-1.5', disabled && 'opacity-50', className)} style={style}>
      {navBtn('prev', current <= 1, '上一页')}
      {buildPages(current, pageCount).map((p, i) =>
        p === 'ellipsis' ? (
          <span key={`e${i}`} className="px-1 text-[13px] tabular-nums text-[var(--muted-subtle)]" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === current ? 'page' : undefined}
            aria-label={`第 ${p} 页`}
            disabled={disabled}
            onClick={() => go(p)}
            className={cn(
              'flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-[4px] px-2 text-[13px] font-medium tabular-nums transition-colors',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF]',
              p === current
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'text-[var(--muted)] hover:bg-[var(--default)] hover:text-[var(--foreground)]',
            )}
          >
            {p}
          </button>
        ),
      )}
      {navBtn('next', current >= pageCount, '下一页')}
      {showTotal && (
        <span className="ml-2 text-[12.5px] tabular-nums text-[var(--muted)]">共 {itemCount} 条</span>
      )}
    </nav>
  );
};

Pagination.displayName = 'Merach.Pagination';
