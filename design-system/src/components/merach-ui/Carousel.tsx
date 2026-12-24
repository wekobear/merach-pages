import { useCallback, useEffect, useState } from 'react';
import type { Key, ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clamp, cn, finiteOr, useControllableState, type MerachCommonProps } from './utils';

/* CSS-transform slide carousel with autoplay, circular arrows, dots and keyboard support. */

export interface MerachCarouselItem {
  key: Key;
  content: ReactNode;
  /** Overlay caption at the bottom of the slide. */
  caption?: ReactNode;
}

export interface MerachCarouselProps extends MerachCommonProps {
  items: MerachCarouselItem[];
  activeIndex?: number;
  /** @default 0 */
  defaultIndex?: number;
  onChange?: (index: number) => void;
  /**
   * `true` advances every 4000ms; a number sets the interval in ms.
   * Pauses while the stage is hovered or focused.
   * @default false
   */
  autoplay?: boolean | number;
  /** @default true */
  showArrows?: boolean;
  /** @default true */
  showDots?: boolean;
  /** CSS `aspect-ratio` of the stage, e.g. `"16/9"`. */
  aspectRatio?: string;
  /** Wrap around at the ends. @default true */
  loop?: boolean;
  /** @default "轮播" */
  ariaLabel?: string;
  locale?: 'zh' | 'en';
}

const DEFAULT_INTERVAL = 4000;

const ARROW =
  'absolute top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)] backdrop-blur transition-colors hover:bg-[var(--default)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] disabled:cursor-not-allowed disabled:opacity-40';

const FOCUS = 'cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]';

export const Carousel: React.FC<MerachCarouselProps> = ({
  items,
  activeIndex,
  defaultIndex = 0,
  onChange,
  autoplay = false,
  showArrows = true,
  showDots = true,
  aspectRatio,
  loop = true,
  className,
  style,
  locale = 'zh',
  ariaLabel = locale === 'en' ? 'Carousel' : '轮播',
}) => {
  const count = items.length;
  const lastIndex = Math.max(0, count - 1);
  const [storedIndex, setIndex] = useControllableState<number>({
    value: activeIndex,
    defaultValue: defaultIndex,
    finalValue: 0,
    onChange,
  });
  const index = clamp(Math.trunc(storedIndex) || 0, 0, lastIndex);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const rotating = Boolean(autoplay) && !paused && count > 1 && (loop || index < lastIndex);

  const step = useCallback((delta: number) => {
    setIndex((previous) => {
      const next = clamp(Math.trunc(finiteOr(previous, 0)), 0, lastIndex) + delta;
      return loop ? (next + count) % count : clamp(next, 0, lastIndex);
    });
  }, [count, lastIndex, loop, setIndex]);

  useEffect(() => {
    if (!rotating) return;
    const interval = typeof autoplay === 'number' && Number.isFinite(autoplay) && autoplay > 0
      ? Math.min(autoplay, 2_147_483_647)
      : DEFAULT_INTERVAL;
    const id = window.setInterval(() => step(1), interval);
    return () => window.clearInterval(id);
  }, [autoplay, rotating, step]);

  if (count === 0) return null;
  const multiple = count > 1;
  const dotsShown = showDots && multiple;

  return (
    <div
      role="region"
      aria-roledescription={locale === 'en' ? 'carousel' : '轮播'}
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || count < 2) return;
        if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable], [role="slider"]')) return;
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className={cn(
        'relative w-full overflow-hidden rounded-[6px] bg-[var(--merach-gray-1)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
        className,
      )}
      style={{ aspectRatio, ...style }}
    >
      <div
        aria-live={rotating ? 'off' : 'polite'}
        className="flex h-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {items.map((item, i) => {
          const active = i === index;
          return (
            <div
              key={item.key}
              role="group"
              aria-roledescription={locale === 'en' ? 'slide' : '幻灯片'}
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={!active}
              inert={!active}
              className="relative min-w-0 shrink-0 basis-full"
            >
              {item.content}
              {item.caption != null && (
                <div
                  className={cn(
                    'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-10 text-[13px] text-white',
                    dotsShown ? 'pb-10' : 'pb-4',
                  )}
                >
                  {item.caption}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {showArrows && multiple && (
        <>
          <button
            type="button"
            aria-label={locale === 'en' ? 'Previous slide' : '上一张'}
            disabled={!loop && index === 0}
            onClick={() => step(-1)}
            className={cn(ARROW, 'left-3')}
          >
            <ChevronLeft aria-hidden className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={locale === 'en' ? 'Next slide' : '下一张'}
            disabled={!loop && index === lastIndex}
            onClick={() => step(1)}
            className={cn(ARROW, 'right-3')}
          >
            <ChevronRight aria-hidden className="h-5 w-5" />
          </button>
        </>
      )}
      {dotsShown && (
        <div className="absolute inset-x-0 bottom-1 flex justify-center gap-0.5">
          {items.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.key}
                type="button"
                aria-label={locale === 'en' ? `Slide ${i + 1} of ${count}` : `第 ${i + 1} 张，共 ${count} 张`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setIndex(i)}
                className={cn('flex h-6 w-6 items-center justify-center', FOCUS)}
              >
                <span
                  aria-hidden
                  className={cn(
                    'block h-1.5 rounded-full transition-all duration-300',
                    active ? 'w-5 bg-[var(--foreground)]' : 'w-1.5 bg-[var(--foreground)]/30 hover:bg-[var(--foreground)]/50',
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

Carousel.displayName = 'Merach.Carousel';
