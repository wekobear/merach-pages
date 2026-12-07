import type { ReactNode } from 'react';
import { CircleCheck, CircleX, Compass, Info, TriangleAlert } from 'lucide-react';
import { cn, type MerachCommonProps } from './utils';

/* Full result feedback view for success, error, warning, info and 404 outcomes. */

export type MerachResultStatus = 'success' | 'error' | 'warning' | 'info' | '404';

export interface MerachResultProps extends MerachCommonProps {
  /** @default "info" */
  status?: MerachResultStatus;
  /** Main headline. */
  title?: ReactNode;
  /** Supporting line under the title (kept to a readable line length). */
  subtitle?: ReactNode;
  /** Action slot, usually Merach Buttons. */
  extra?: ReactNode;
  /** Detail summary rendered inside a 6px warm/neutral surface below the actions. */
  children?: ReactNode;
}

/* Icon badges use the soft WCAG AA text pairs on a 12% tint of the matching solid token. */
const STATUS: Record<MerachResultStatus, { icon: typeof Info; badge: string; label: string }> = {
  success: { icon: CircleCheck, badge: 'bg-[#08D994]/12 text-[#066A50] dark:text-[#08D994]', label: '成功' },
  error: { icon: CircleX, badge: 'bg-[#D32F2F]/10 text-[#B71C1C] dark:text-[#FF6B66]', label: '失败' },
  warning: { icon: TriangleAlert, badge: 'bg-[#FF7049]/12 text-[#B93812] dark:text-[#FF7049]', label: '警告' },
  info: { icon: Info, badge: 'bg-[#14C3FF]/12 text-[#006B99] dark:text-[#14C3FF]', label: '提示' },
  '404': { icon: Compass, badge: 'bg-[var(--default)] text-[var(--foreground)]', label: '页面不存在' },
};

export const Result: React.FC<MerachResultProps> = ({
  status = 'info',
  title,
  subtitle,
  extra,
  children,
  className,
  style,
}) => {
  const { icon: Icon, badge, label } = STATUS[status];

  return (
    <div
      className={cn('flex flex-col items-center justify-center rounded-[6px] px-6 py-12 text-center', className)}
      style={style}
    >
      <div
        role="img"
        aria-label={label}
        className={cn('flex h-16 w-16 items-center justify-center rounded-full', badge)}
      >
        <Icon className="h-7 w-7" strokeWidth={1.8} aria-hidden />
      </div>
      {title != null && (
        <div className="mt-5 text-[20px] font-semibold leading-[1.3] tracking-[-0.02em] text-[var(--foreground)]">
          {title}
        </div>
      )}
      {subtitle != null && (
        <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-[var(--merach-gray-7)] dark:text-[var(--muted)]">
          {subtitle}
        </p>
      )}
      {extra != null && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{extra}</div>}
      {children != null && (
        <div className="mt-6 w-full max-w-[480px] rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--merach-gray-1)] p-4 text-left text-[13px] leading-relaxed text-[var(--foreground)]">
          {children}
        </div>
      )}
    </div>
  );
};

Result.displayName = 'Merach.Result';
