import type { Key, ReactNode } from 'react';
import { clamp, cn, type MerachCommonProps } from './utils';

/* Key-value specification grid with optional borders and tinted label cells. */

export type MerachDescriptionsColumns = 1 | 2 | 3;
export type MerachDescriptionsLayout = 'horizontal' | 'vertical';
export type MerachDescriptionsSize = 'sm' | 'md';

export interface MerachDescriptionItem {
  key?: Key;
  label: ReactNode;
  value: ReactNode;
  /**
   * Columns the item occupies. Clamped to the column count.
   * @default 1
   */
  span?: number;
}

export interface MerachDescriptionsProps extends MerachCommonProps {
  /** Heading rendered above the grid. */
  title?: ReactNode;
  /** Actions rendered at the right edge of the header. */
  extra?: ReactNode;
  items: MerachDescriptionItem[];
  /** @default 2 */
  columns?: MerachDescriptionsColumns;
  /**
   * 6px outer border, 1px cell dividers and tinted label cells.
   * @default true
   */
  bordered?: boolean;
  /** @default "horizontal" */
  layout?: MerachDescriptionsLayout;
  /** @default "md" */
  size?: MerachDescriptionsSize;
}

const PAD = {
  sm: 'px-3 py-2',
  md: 'px-4 py-3',
} as const;

const TEXT = {
  sm: { label: 'text-[12px]', value: 'text-[12.5px]' },
  md: { label: 'text-[12.5px]', value: 'text-[13.5px]' },
} as const;

interface Slot {
  item?: MerachDescriptionItem;
  row: number;
  start: number;
  span: number;
}

/** Places items into rows and appends filler slots so every row is complete. */
function layout(items: MerachDescriptionItem[], columns: number): Slot[] {
  const slots: Slot[] = [];
  let row = 0;
  let cursor = 0;
  items.forEach((item) => {
    const span = clamp(Math.trunc(item.span ?? 1) || 1, 1, columns);
    if (cursor + span > columns) {
      if (cursor < columns) slots.push({ row, start: cursor, span: columns - cursor });
      row += 1;
      cursor = 0;
    }
    slots.push({ item, row, start: cursor, span });
    cursor += span;
  });
  if (items.length && cursor < columns) slots.push({ row, start: cursor, span: columns - cursor });
  return slots;
}

export const Descriptions: React.FC<MerachDescriptionsProps> = ({
  title,
  extra,
  items,
  columns = 2,
  bordered = true,
  layout: layoutProp = 'horizontal',
  size = 'md',
  className,
  style,
}) => {
  const horizontal = layoutProp === 'horizontal';
  const slots = layout(items, columns);

  return (
    <div className={cn('w-full', className)} style={style}>
      {(title != null || extra != null) && (
        <div className="mb-3 flex items-center justify-between gap-4">
          {title != null && <div className="text-[15px] font-semibold text-[var(--foreground)]">{title}</div>}
          {extra != null && <div className="shrink-0">{extra}</div>}
        </div>
      )}
      <div
        role="list"
        className={cn(
          'grid',
          bordered
            ? 'gap-px overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--merach-gray-3)]'
            : 'gap-x-6 gap-y-4',
        )}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {slots.map((slot, index) => {
          const place = { gridColumn: `${slot.start + 1} / span ${slot.span}`, gridRow: slot.row + 1 };
          if (!slot.item) return <div key={`fill-${index}`} aria-hidden style={place} className="bg-[var(--surface)]" />;
          return (
            <div
              key={slot.item.key ?? index}
              role="listitem"
              style={place}
              className={cn('flex min-w-0', horizontal ? 'flex-row' : 'flex-col', bordered && 'bg-[var(--surface)]')}
            >
              <div
                className={cn(
                  'min-w-0 break-words text-[var(--merach-gray-7)] dark:text-[var(--muted)]',
                  TEXT[size].label,
                  bordered && cn(PAD[size], 'bg-[var(--merach-gray-1)]', horizontal ? 'border-r border-[var(--merach-gray-3)]' : 'border-b border-[var(--merach-gray-3)]'),
                  !bordered && (horizontal ? 'w-[34%] shrink-0 pr-3' : 'pb-1'),
                )}
              >
                {slot.item.label}
              </div>
              <div
                className={cn(
                  'min-w-0 flex-1 break-words font-medium tabular-nums text-[var(--foreground)]',
                  TEXT[size].value,
                  bordered && PAD[size],
                )}
              >
                {slot.item.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

Descriptions.displayName = 'Merach.Descriptions';
