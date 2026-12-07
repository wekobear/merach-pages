import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Search, WifiOff } from 'lucide-react';
import { cn, type MerachCommonProps } from './utils';

/* Empty states for missing data, search, network and error feedback. */

export type MerachEmptyStatus = 'default' | 'search' | 'network' | 'error';

export interface MerachEmptyProps extends MerachCommonProps {
  /** @default "default" */
  status?: MerachEmptyStatus;
  title?: string;
  description?: string;
  /** Call-to-action slot (usually a Merach Button). */
  action?: ReactNode;
  /** Custom illustration node; replaces the status glyph. */
  image?: ReactNode;
}

const STATUS_ICON: Record<MerachEmptyStatus, typeof Inbox> = {
  default: Inbox,
  search: Search,
  network: WifiOff,
  error: AlertTriangle,
};

export const Empty: React.FC<MerachEmptyProps> = ({
  status = 'default',
  title,
  description,
  action,
  image,
  className,
  style,
}) => {
  const Icon = STATUS_ICON[status];

  return (
    <div
      className={cn('flex flex-col items-center justify-center px-6 py-10 text-center', className)}
      style={style}
    >
      <div
        aria-hidden
        className={cn(
          'flex h-16 w-16 items-center justify-center rounded-full',
          'bg-[var(--default)] text-[var(--muted)]',
        )}
      >
        {image ?? <Icon className="h-7 w-7" strokeWidth={1.6} />}
      </div>
      {title && (
        <div className="mt-4 text-[14.5px] font-semibold tracking-[-0.01em] text-[var(--foreground)]">
          {title}
        </div>
      )}
      {description && (
        <p className="mt-1.5 max-w-[300px] text-[13px] leading-relaxed text-[var(--muted)]">
          {description}
        </p>
      )}
      {action != null && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
};

Empty.displayName = 'Merach.Empty';
