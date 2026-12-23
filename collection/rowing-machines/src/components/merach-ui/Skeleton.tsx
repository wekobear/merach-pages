import type { ReactNode } from 'react';
import { clamp, cn, finiteOr, type MerachCommonProps } from './utils';

/* Loading placeholder with an optional heading, avatar and text rows. */

export interface MerachSkeletonProps extends MerachCommonProps {
  /**
   * Number of text rows (0–1000).
   * @default 3
   */
  rows?: number;
  /**
   * Render a circular avatar placeholder.
   * @default false
   */
  avatar?: boolean;
  /**
   * Render a heading bar.
   * @default true
   */
  title?: boolean;
  /** @default true */
  animated?: boolean;
  /**
   * When false, render `children` instead (async-ready pattern).
   * @default true
   */
  loading?: boolean;
  children?: ReactNode;
}

export const Skeleton: React.FC<MerachSkeletonProps> = ({
  rows = 3,
  avatar = false,
  title = true,
  animated = true,
  loading = true,
  children,
  className,
  style,
}) => {
  if (!loading) return <>{children}</>;

  const rowCount = clamp(Math.trunc(finiteOr(rows, 3)), 0, 1000);
  const block = (extra?: string, key?: string | number) => (
    <div
      key={key}
      aria-hidden
      className={cn(
        'rounded-full bg-[var(--default)]',
        animated && 'motion-safe:animate-pulse',
        extra,
      )}
    />
  );

  return (
    <div role="status" className={cn('w-full space-y-3', className)} style={style}>
      <span className="sr-only">加载中</span>
      <div className="flex items-start gap-3">
        {avatar && block('h-11 w-11 shrink-0 rounded-full')}
        <div className="min-w-0 flex-1 space-y-2.5">
          {title && block('h-3.5 w-1/3')}
          {Array.from({ length: rowCount }, (_, i) =>
            block(i === rowCount - 1 ? 'h-3 w-2/3' : 'h-3 w-full', i),
          )}
        </div>
      </div>
    </div>
  );
};

Skeleton.displayName = 'Merach.Skeleton';
