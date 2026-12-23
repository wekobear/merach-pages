import type { ReactNode } from 'react';
import { Check, CircleAlert, X } from 'lucide-react';
import { cn, type MerachCommonProps } from './utils';

/* Vertical event log with semantic tone dots and tabular timestamps. */

export type MerachTimelineTone = 'default' | 'brand' | 'success' | 'warning' | 'danger';

export type MerachTimelineMode = 'left' | 'alternate';

export interface MerachTimelineItem {
  /** Stable identity for list rendering. Falls back to the array index. */
  key?: string | number;
  title: ReactNode;
  description?: ReactNode;
  /** Time label; rendered with tabular-nums so columns of times stay aligned. */
  timestamp?: ReactNode;
  /** @default "default" */
  tone?: MerachTimelineTone;
  /** Custom glyph rendered inside a 24px node, replacing the tone dot. */
  icon?: ReactNode;
}

export interface MerachTimelineProps extends MerachCommonProps {
  items: MerachTimelineItem[];
  /** @default "left" */
  mode?: MerachTimelineMode;
  /** Append an in-progress node with a pulsing dot after the last item. */
  pending?: boolean;
}

const DOT: Record<MerachTimelineTone, string> = {
  default: 'border-2 border-[var(--merach-gray-3)] bg-[var(--surface)]',
  brand: 'bg-[#14C3FF] ring-4 ring-[#14C3FF]/12',
  success: 'bg-[#08D994] ring-4 ring-[#08D994]/12',
  warning: 'bg-[#FF7049] ring-4 ring-[#FF7049]/12',
  danger: 'bg-[#D32F2F] ring-4 ring-[#D32F2F]/12',
};

const TONE_LABEL: Record<MerachTimelineTone, string> = {
  default: '事件',
  brand: '品牌',
  success: '成功',
  warning: '警告',
  danger: '错误',
};

/** Non-color cue inside semantic dots so tone is never conveyed by hue alone. */
function DotGlyph({ tone }: { tone: MerachTimelineTone }) {
  const glyph = 'absolute h-2 w-2 text-[#101820]';
  switch (tone) {
    case 'success':
      return <Check className={glyph} strokeWidth={4} />;
    case 'warning':
      return <CircleAlert className={glyph} strokeWidth={3.5} />;
    case 'danger':
      return <X className="absolute h-2 w-2 text-white" strokeWidth={4} />;
    default:
      return null;
  }
}

export const Timeline: React.FC<MerachTimelineProps> = ({
  items,
  mode = 'left',
  pending = false,
  className,
  style,
}) => {
  const alternate = mode === 'alternate';
  const rows: Array<MerachTimelineItem & { pending?: boolean }> = pending
    ? [...items, { key: '__pending__', title: null, pending: true }]
    : items;

  return (
    <ol
      className={cn('flex flex-col', className)}
      style={style}
      aria-busy={pending || undefined}
    >
      {rows.map((item, index) => {
        const isLast = index === rows.length - 1;
        const left = index % 2 === 0;
        const tone = item.tone ?? 'default';
        return (
          <li
            key={item.key ?? index}
            className={cn(
              'relative grid grid-cols-[24px_1fr] gap-x-3 pb-6 last:pb-0',
              alternate && 'md:grid-cols-[1fr_24px_1fr]',
              alternate && left && 'md:[&>header]:col-start-1 md:[&>header]:text-right',
              alternate && !left && 'md:[&>header]:col-start-3',
            )}
          >
            {/* Connector line through the node column. */}
            <span
              aria-hidden
              className={cn(
                'absolute inset-y-0 left-[11px] w-px bg-[var(--merach-gray-3)]',
                alternate && 'md:left-1/2 md:-translate-x-1/2',
                index === 0 && 'top-2',
                isLast && 'bottom-2',
              )}
            />
            <span className={cn('relative col-start-1 row-start-1 flex h-6 items-center justify-center', alternate && 'md:col-start-2')}>
              {item.icon !== undefined ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--merach-gray-3)] bg-[var(--surface)] text-[var(--foreground)] [&>svg]:h-3.5 [&>svg]:w-3.5">
                  {item.icon}
                </span>
              ) : (
                <span
                  role="img"
                  aria-label={item.pending ? '进行中' : TONE_LABEL[tone]}
                  className={cn(
                    'relative flex h-3 w-3 items-center justify-center rounded-full',
                    DOT[tone],
                    item.pending && 'motion-safe:animate-pulse border-2 border-[#0077A8] bg-[var(--surface)] dark:border-[#14C3FF]',
                  )}
                >
                  <DotGlyph tone={tone} />
                </span>
              )}
            </span>
            {!item.pending && (
              <header className="col-start-2 row-start-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-[14px] font-medium leading-5 text-[var(--foreground)]">
                    {item.title}
                  </span>
                  {item.timestamp !== undefined && (
                    <time className="text-[12px] leading-5 tabular-nums text-[var(--merach-gray-7)] dark:text-[var(--muted)]">
                      {item.timestamp}
                    </time>
                  )}
                </div>
                {item.description !== undefined && (
                  <p className="mt-1 text-[13px] leading-5 text-[var(--merach-gray-7)] dark:text-[var(--muted)]">
                    {item.description}
                  </p>
                )}
              </header>
            )}
          </li>
        );
      })}
    </ol>
  );
};

Timeline.displayName = 'Merach.Timeline';
