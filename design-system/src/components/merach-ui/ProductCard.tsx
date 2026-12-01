import type { ReactNode } from 'react';
import { ShoppingCart } from 'lucide-react';
import { clamp, cn, MERACH, type MerachIntent, type MerachCommonProps } from './utils';
import { Button } from './Button';
import { Price } from './Price';
import { Rate } from './Rate';
import { Tag } from './Tag';
import { Progress } from './Progress';

export { Card } from './Card';
export type { MerachCardProps, MerachCardSurface, MerachCardShadow } from './Card';
import type { MerachCardShadow } from './Card';

/* Homepage commerce card composed from Price, Tag, Rate, Progress and Button. */
export type MerachProductBadgeIntent = Extract<MerachIntent, 'brand' | 'success' | 'warning' | 'danger'>;

export interface MerachProductBadge {
  label: string;
  /** @default "brand" */
  intent?: MerachProductBadgeIntent;
}

export interface MerachProductMetric {
  label: string;
  /** Short value readout, e.g. `3.2 kg`. */
  value: string;
  /** 0 – 100 bar fill. */
  percent?: number;
  /**
   * Progress bar color.
   * @default MERACH.starRiver
   */
  color?: string;
}

export interface MerachProductCardProps extends MerachCommonProps {
  title: string;
  subtitle?: string;
  /** Corner badge text (e.g. 新品 / 限时直降). */
  badge?: MerachProductBadge;
  image?: ReactNode;
  price: number;
  originalPrice?: number;
  /** @default "¥" */
  symbol?: string;
  rating?: number;
  reviews?: number;
  /** @default [] */
  metrics?: MerachProductMetric[];
  /** @default "加入购物车" */
  buyText?: string;
  /** @default "查看详情" */
  detailText?: string;
  /**
   * Shadow behavior: rest state is shadowless; PC pointer hover reveals `0 4px 16px 0 rgba(156,164,172,0.3)`.
   * @default "hover"
   */
  shadow?: MerachCardShadow;
  onBuy?: () => void;
  onDetail?: () => void;
}

const IMAGE_TONE = `radial-gradient(120% 100% at 85% 20%, rgba(20, 195, 255, 0.28) 0%, rgba(255, 255, 255, 0) 60%), var(--surface-secondary)`;

export const ProductCard: React.FC<MerachProductCardProps> = ({
  title,
  subtitle,
  badge,
  image,
  price,
  originalPrice,
  symbol = '¥',
  rating,
  reviews,
  metrics = [],
  buyText = '加入购物车',
  detailText = '查看详情',
  shadow = 'hover',
  onBuy,
  onDetail,
  className,
  style,
}) => {
  const ratingValue = rating !== undefined && Number.isFinite(rating) ? clamp(rating, 0, 5) : undefined;
  const reviewCount = reviews !== undefined && Number.isFinite(reviews) ? Math.max(0, Math.floor(reviews)) : undefined;
  return (
    <div
      className={cn(
        'group flex w-full max-w-[380px] flex-col rounded-[6px] border border-[var(--merach-gray-3)]/70 bg-[var(--surface)] p-3.5',
        shadow === 'always' && 'shadow-[var(--merach-shadow-card)]',
        shadow === 'hover' && 'merach-card-hover-shadow motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:hover:-translate-y-[3px]',
        className,
      )}
      style={style}
    >
      {/* Media */}
      <div className="relative overflow-hidden rounded-[4px]">
        <div
          className="flex aspect-[16/10] items-center justify-center"
          style={{ background: IMAGE_TONE }}
        >
          {image ?? (
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-6" aria-hidden>
              <img
                src={`${import.meta.env.BASE_URL}assets/logo/logo-emblem.svg`}
                alt=""
                className="pointer-events-none absolute -bottom-6 right-0 h-[110%] w-auto opacity-35 dark:opacity-20"
              />
              <svg
                viewBox="0 0 220 96"
                fill="none"
                className="relative z-10 h-[62%] w-auto text-[#101820]/80 dark:text-white/80"
              >
                <rect x="24" y="68" width="172" height="6" rx="3" fill="currentColor" opacity="0.22" />
                <path
                  d="M36 66L58 34C62 28 69 25 76 26L92 29C99 30 105 36 106 43L109 64"
                  stroke="currentColor"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="72" cy="48" r="14" stroke="#14C3FF" strokeWidth="3.5" fill="none" />
                <circle cx="72" cy="48" r="4.5" fill="#14C3FF" />
                <path d="M98 62H176" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                <rect x="132" y="51" width="24" height="7" rx="3.5" fill="currentColor" />
                <path d="M40 72H56M168 72H184" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </div>
          )}
        </div>
        {badge && (
          <div className="absolute left-2.5 top-2.5">
            <Tag intent={badge.intent ?? 'brand'} variant="solid" size="sm">
              {badge.label}
            </Tag>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col px-1 pt-3">
        <div className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--foreground)]">
          {title}
        </div>
        {subtitle && (
          <div className="mt-0.5 truncate text-[12.5px] text-[var(--muted)]">{subtitle}</div>
        )}

        {ratingValue !== undefined && (
          <div className="mt-1.5 flex items-center gap-1.5">
            <span aria-hidden className="inline-flex"><Rate value={ratingValue} readOnly size="sm" /></span>
            <span className="text-[12px] tabular-nums text-[var(--muted)]">
              <span className="sr-only">评分 </span>{ratingValue.toFixed(1)}<span className="sr-only"> / 5 星</span>
              {reviewCount !== undefined && (
                <span> · {reviewCount} 条评价</span>
              )}
            </span>
          </div>
        )}

        {metrics.length > 0 && (
          <div className="mt-3 space-y-2">
            {metrics.map((m, index) => (
              <div key={`${m.label}-${index}`} className="flex items-center gap-2.5">
                <span className="w-16 shrink-0 text-[11.5px] text-[var(--muted)]">{m.label}</span>
                {m.percent !== undefined && Number.isFinite(m.percent) ? (
                  <Progress
                    percent={m.percent}
                    ariaLabel={m.label}
                    strokeHeight={5}
                    color={m.color ?? MERACH.starRiver}
                    className="min-w-0 flex-1"
                  />
                ) : <span className="flex-1" />}
                <span className="min-w-12 text-right text-[11.5px] font-medium tabular-nums text-[var(--foreground)]">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3">
          <Price
            price={price}
            originalPrice={originalPrice}
            symbol={symbol}
            size="lg"
            tone={originalPrice !== undefined ? 'promo' : 'default'}
            thousands
          />
        </div>

        {(onDetail || onBuy) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {onDetail && (
              <Button variant="outline" size="sm" onClick={onDetail} className="flex-1">
                {detailText}
              </Button>
            )}
            {onBuy && (
              <Button variant="primary" size="sm" onClick={onBuy} icon={<ShoppingCart />} className="flex-1">
                {buyText}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

ProductCard.displayName = 'Merach.ProductCard';
