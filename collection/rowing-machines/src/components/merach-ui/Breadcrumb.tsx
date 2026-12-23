import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn, type MerachCommonProps } from './utils';

/* Breadcrumb trail with a customizable separator. */

export interface MerachBreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface MerachBreadcrumbProps extends MerachCommonProps {
  items: MerachBreadcrumbItem[];
  /**
   * Custom separator node; defaults to a chevron glyph.
   * @default decorative ChevronRight icon
   */
  separator?: ReactNode;
  /** @default "面包屑" */
  ariaLabel?: string;
}

export const Breadcrumb: React.FC<MerachBreadcrumbProps> = ({
  items,
  separator,
  className,
  style,
  ariaLabel = '面包屑',
}) => {
  return (
    <nav aria-label={ariaLabel} className={cn('w-full', className)} style={style}>
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px]">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          const linkStyle = 'cursor-pointer text-[var(--muted)] transition-colors hover:text-[#0369A1] dark:hover:text-[#14C3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--foreground)]';
          return (
            <li key={i} className="flex items-center gap-1.5">
              {isLast ? (
                <span aria-current="page" className="font-medium text-[var(--foreground)]">
                  {item.label}
                </span>
              ) : item.href !== undefined ? (
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (item.onClick && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                      e.preventDefault();
                      item.onClick();
                    }
                  }}
                  className={linkStyle}
                >
                  {item.label}
                </a>
              ) : item.onClick ? (
                <button type="button" onClick={item.onClick} className={linkStyle}>
                  {item.label}
                </button>
              ) : (
                <span className="text-[var(--muted)]">{item.label}</span>
              )}
              {!isLast && (
                <span className="flex items-center text-[var(--muted-subtle)]" aria-hidden>
                  {separator ?? <ChevronRight className="h-3.5 w-3.5" />}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

Breadcrumb.displayName = 'Merach.Breadcrumb';
