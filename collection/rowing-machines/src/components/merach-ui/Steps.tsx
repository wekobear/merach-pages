import { Check } from 'lucide-react';
import { cn, type MerachCommonProps } from './utils';

/* Horizontal or vertical progress through an ordered set of steps. */

export type MerachStepsDirection = 'horizontal' | 'vertical';

export interface MerachStepItem {
  title: string;
  description?: string;
  disabled?: boolean;
}

export interface MerachStepsProps extends MerachCommonProps {
  items: MerachStepItem[];
  /** Index of the current step (0-based). Steps before it are done. */
  current: number;
  /** @default "horizontal" */
  direction?: MerachStepsDirection;
}

export const Steps: React.FC<MerachStepsProps> = ({
  items,
  current,
  direction = 'horizontal',
  className,
  style,
}) => {
  const rail = (done: boolean) => (
    <span
      aria-hidden
      className={cn(
        'block h-[2px] flex-1 rounded-full transition-colors duration-300',
        done ? 'bg-[#14C3FF]/70' : 'bg-[var(--border)]',
        direction === 'vertical' && 'hidden',
      )}
    />
  );

  const node = (state: 'done' | 'current' | 'pending', i: number) => (
    <span
      aria-hidden
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold tabular-nums transition-colors duration-300',
        state === 'done' && 'bg-[#14C3FF]/14 text-[#0369A1] dark:text-[#14C3FF]',
        state === 'current' && 'bg-[#101820] text-white dark:bg-[#FAFAFA] dark:text-[#101820]',
        state === 'pending' && 'bg-[var(--default)] text-[var(--muted)]',
        items[i]?.disabled && 'opacity-45',
      )}
    >
      {state === 'done' ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> : i + 1}
    </span>
  );

  const stateOf = (i: number, item: MerachStepItem): 'done' | 'current' | 'pending' => {
    if (item.disabled) return 'pending';
    if (i < current) return 'done';
    if (i === current) return 'current';
    return 'pending';
  };

  if (direction === 'vertical') {
    return (
      <ol className={cn('flex flex-col', className)} style={style}>
        {items.map((item, i) => {
          const state = stateOf(i, item);
          const isLast = i === items.length - 1;
          return (
            <li key={i} aria-current={state === 'current' ? 'step' : undefined} aria-disabled={item.disabled || undefined} className="flex gap-3">
              <div className="flex flex-col items-center">
                {node(state, i)}
                {!isLast && (
                  <span
                    aria-hidden
                    className={cn(
                      'my-1 w-[2px] flex-1 rounded-full transition-colors duration-300',
                      state === 'done' ? 'bg-[#14C3FF]/70' : 'bg-[var(--border)]',
                    )}
                  />
                )}
              </div>
              <div className={cn('pb-6', isLast && 'pb-0')}>
                <div
                  className={cn(
                    'pt-1 text-[14px] font-medium leading-none',
                    state === 'pending' ? 'text-[var(--muted)]' : 'text-[var(--foreground)]',
                  )}
                >
                  {state === 'done' && <span className="sr-only">已完成 </span>}
                  {item.title}
                </div>
                {item.description && (
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className={cn('flex w-full items-start', className)} style={style}>
      {items.map((item, i) => {
        const state = stateOf(i, item);
        const isLast = i === items.length - 1;
        return (
          <li key={i} aria-current={state === 'current' ? 'step' : undefined} aria-disabled={item.disabled || undefined} className="flex min-w-0 flex-1 items-start">
            <div className="flex min-w-0 flex-col items-center gap-1.5">
              {node(state, i)}
              <div className="break-words text-center">
                <div
                  className={cn(
                    'text-[13px] font-medium leading-tight',
                    state === 'pending' ? 'text-[var(--muted)]' : 'text-[var(--foreground)]',
                  )}
                >
                  {state === 'done' && <span className="sr-only">已完成 </span>}
                  {item.title}
                </div>
                {item.description && (
                  <div className="mt-0.5 hidden text-[11.5px] leading-tight text-[var(--muted)] sm:block">
                    {item.description}
                  </div>
                )}
              </div>
            </div>
            {!isLast && <div className="mt-[13px] flex flex-1 px-2">{rail(state === 'done')}</div>}
          </li>
        );
      })}
    </ol>
  );
};

Steps.displayName = 'Merach.Steps';
