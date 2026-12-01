import type { ReactNode } from 'react';
import { cn, type MerachCommonProps } from './utils';

/* Structured data list: 6px bordered wrapper, optional header/footer, split rows, structured items or custom children. */

export type MerachListSize = 'sm' | 'md';

export interface MerachListItem {
  key: string;
  title: ReactNode;
  description?: ReactNode;
  /** Leading media (usually an Avatar or icon). */
  avatar?: ReactNode;
  /** Tertiary line (time, count, status). */
  meta?: ReactNode;
  /** Right-aligned action area. */
  extra?: ReactNode;
  /** Makes the row content a button; the extra slot stays independently interactive. */
  onClick?: () => void;
}

export interface MerachListProps extends MerachCommonProps {
  /** Structured rows; omit to supply custom `children` instead. */
  items?: MerachListItem[];
  header?: ReactNode;
  footer?: ReactNode;
  /** @default true */
  bordered?: boolean;
  /** Dividers between rows. @default true */
  split?: boolean;
  /** @default "md" */
  size?: MerachListSize;
  /** @default "暂无数据" */
  emptyText?: ReactNode;
  /** Custom row content; takes precedence over `items`. */
  children?: ReactNode;
}

const PADDING: Record<MerachListSize, string> = {
  sm: 'px-3 py-2',
  md: 'px-4 py-3',
};

const ListItemRow: React.FC<{ item: MerachListItem; size: MerachListSize }> = ({ item, size }) => {
  const extra = item.extra == null ? null : <span className="flex shrink-0 items-center self-center">{item.extra}</span>;
  const content = (
    <>
      {item.avatar != null && <span className="mt-0.5 flex shrink-0 items-center">{item.avatar}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[14px] leading-snug font-medium text-[var(--foreground)]">{item.title}</span>
        {item.description != null && (
          <span className="text-[13px] leading-relaxed text-[var(--muted)]">{item.description}</span>
        )}
        {item.meta != null && (
          <span className="text-[12px] leading-none text-[var(--muted)] tabular-nums">{item.meta}</span>
        )}
      </span>
    </>
  );

  if (item.onClick) {
    const rowButton = (
      <button
        type="button"
        onClick={item.onClick}
        className={cn(
          'flex cursor-pointer items-start gap-3 text-left transition-colors',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF]',
          extra ? 'min-w-0 flex-1' : 'w-full hover:bg-[var(--default)]',
          PADDING[size],
        )}
      >
        {content}
      </button>
    );
    return extra ? (
      <div className="flex items-center transition-colors hover:bg-[var(--default)]">
        {rowButton}
        <div className={PADDING[size]}>{extra}</div>
      </div>
    ) : rowButton;
  }

  return (
    <div className={cn('flex items-start gap-3', PADDING[size])}>
      {content}
      {extra}
    </div>
  );
};

export const List: React.FC<MerachListProps> = ({
  items,
  header,
  footer,
  bordered = true,
  split = true,
  size = 'md',
  emptyText = '暂无数据',
  children,
  className,
  style,
}) => {
  const body =
    children != null
      ? children
      : items && items.length > 0
        ? (
            <ul role="list" className={cn(split && '[&>li]:border-b [&>li]:border-[var(--separator)] [&>li:last-child]:border-b-0')}>
              {items.map((item) => (
                <li key={item.key}>
                  <ListItemRow item={item} size={size} />
                </li>
              ))}
            </ul>
          )
        : (
            <div role="status" className="px-4 py-8 text-center text-[13px] text-[var(--muted)]">
              {emptyText}
            </div>
          );

  return (
    <div
      className={cn(
        'w-full rounded-[6px] bg-[var(--surface)]',
        bordered && 'border border-[var(--merach-gray-3)]',
        className,
      )}
      style={style}
    >
      {header != null && (
        <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-medium text-[var(--foreground)]">
          {header}
        </div>
      )}
      {body}
      {footer != null && (
        <div className="border-t border-[var(--separator)] px-4 py-3 text-[13px] text-[var(--muted)]">
          {footer}
        </div>
      )}
    </div>
  );
};

List.displayName = 'Merach.List';
