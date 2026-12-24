import type { AnchorHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from './utils';

/* Anchor with a dedicated brand text color for each theme. */

export type MerachLinkVariant = 'default' | 'brand' | 'quiet';

export interface MerachLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> {
  /** @default "default" */
  variant?: MerachLinkVariant;
  /**
   * Show persistent underline (default: always for default, on hover or focus for brand and quiet).
   * @default true for the default variant, otherwise false
   */
  underline?: boolean;
  /**
   * Appends the external-link glyph and opens in a new tab.
   * @default false
   */
  external?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const VARIANT_CLASSES = {
  default:
    'font-medium text-[var(--foreground)] decoration-current decoration-1 underline-offset-4 hover:decoration-[var(--foreground)]',
  // Brand link text meets AA on the white, warm and neutral homepage surfaces.
  brand:
    'font-medium text-[#0077A8] decoration-current decoration-1 underline-offset-4 hover:text-[#006B99] dark:text-[#14C3FF] dark:hover:text-[#5ed4ff]',
  quiet:
    'font-medium text-[var(--merach-gray-7)] underline-offset-4 hover:text-[var(--foreground)]',
} as const;

export const Link: React.FC<MerachLinkProps> = ({
  variant = 'default',
  underline,
  external = false,
  children,
  className,
  style,
  rel,
  target,
  ...rest
}) => {
  return (
    <a
      target={external ? '_blank' : target}
      rel={external ? [...new Set([...(rel?.split(/\s+/).filter(Boolean) ?? []), 'noopener', 'noreferrer'])].join(' ') : rel}
      className={cn(
        'inline-flex cursor-pointer items-center gap-1 tracking-[-0.02em] transition-[color,opacity] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
        VARIANT_CLASSES[variant],
        (underline ?? variant === 'default') ? 'underline' : 'hover:underline focus-visible:underline',
        className,
      )}
      style={style}
      {...rest}
    >
      {children}
      {external && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />}
    </a>
  );
};

Link.displayName = 'Merach.Link';
