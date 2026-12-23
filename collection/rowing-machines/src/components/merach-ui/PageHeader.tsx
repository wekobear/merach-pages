import type { CSSProperties, ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { cn } from './utils';
import { Breadcrumb, type MerachBreadcrumbItem } from './Breadcrumb';

/* Structured page header: optional breadcrumb, back arrow (4px), title + tags, subtitle, right-aligned actions, optional content and footer. */

export interface MerachPageHeaderProps {
  /** Page title, rendered as an `h1`. */
  title: ReactNode;
  /** One-line description under the title, capped at ~65 characters per line. */
  subtitle?: ReactNode;
  /** Renders a 4px back arrow button in front of the title. */
  onBack?: () => void;
  /** Accessible label for the back button.
   * @default "Back" */
  backLabel?: string;
  /** Trail rendered above the title. */
  breadcrumb?: MerachBreadcrumbItem[];
  /** Inline tags (e.g. `<Tag>` nodes) placed next to the title. */
  tags?: ReactNode;
  /** Actions aligned to the trailing edge. */
  extra?: ReactNode;
  /** Full-width row under a divider. */
  footer?: ReactNode;
  /** Content between the header row and the footer (e.g. tabs, stats). */
  children?: ReactNode;
  /** Bottom divider.
   * @default true */
  bordered?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const PageHeader: React.FC<MerachPageHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
  breadcrumb,
  tags,
  extra,
  footer,
  children,
  bordered = true,
  className,
  style,
}) => (
  <header
    className={cn('flex w-full min-w-0 flex-col gap-4', bordered && 'border-b border-[var(--separator)] pb-6', className)}
    style={style}
  >
    {breadcrumb && <Breadcrumb items={breadcrumb} />}

    <div className="flex flex-wrap items-start gap-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[var(--merach-gray-3)] bg-[var(--surface)] text-[var(--foreground)] transition-colors duration-200 ease-out hover:bg-[var(--default)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </button>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="m-0 text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--foreground)]">
            {title}
          </h1>
          {tags && <div className="flex flex-wrap items-center gap-1.5">{tags}</div>}
        </div>
        {subtitle && (
          <p className="m-0 max-w-[65ch] text-[14px] leading-[1.6] text-[var(--merach-gray-7)] dark:text-[var(--muted)]">
            {subtitle}
          </p>
        )}
      </div>

      {extra && <div className="flex shrink-0 flex-wrap items-center gap-2">{extra}</div>}
    </div>

    {children && <div className="text-[14px] leading-[1.6] text-[var(--foreground)]">{children}</div>}

    {footer && (
      <div className="border-t border-[var(--separator)] pt-4 text-[14px] leading-[1.6] text-[var(--foreground)]">
        {footer}
      </div>
    )}
  </header>
);

PageHeader.displayName = 'Merach.PageHeader';
