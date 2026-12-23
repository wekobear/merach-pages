import { useId, useRef, useState } from 'react';
import { cn, useControllableState, type MerachCommonProps } from './utils';

/* Homepage underline tabs with an alternate segmented pill variant and keyboard navigation. */

export type MerachTabsVariant = 'line' | 'pill';

export interface MerachTabItem {
  key: string;
  label: React.ReactNode;
  disabled?: boolean;
  /** Optional numeric suffix rendered as tabular count. */
  count?: number;
  /** Content rendered in the associated tab panel. */
  content?: React.ReactNode;
}

export interface MerachTabsProps extends MerachCommonProps {
  items: MerachTabItem[];
  value?: string;
  /** @default first enabled item key */
  defaultValue?: string;
  onChange?: (key: string) => void;
  /**
   * `line` = official homepage .tab-switcher (#D9D9D6 track + #000000 active bar).
   * @default "line"
   */
  variant?: MerachTabsVariant;
  /** @default 选项卡 */
  ariaLabel?: string;
}

export const Tabs: React.FC<MerachTabsProps> = ({
  items,
  value: valueProp,
  defaultValue,
  onChange,
  variant = 'line',
  className,
  style,
  ariaLabel,
}) => {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [focusedKey, setFocusedKey] = useState<string>();
  const enabled = items.filter((item) => !item.disabled);
  const firstKey = enabled[0]?.key;
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue: defaultValue ?? firstKey,
    finalValue: undefined,
    onChange: (key) => {
      if (key !== undefined) onChange?.(key);
    },
  });
  const isEnabled = (key?: string) => enabled.some((item) => item.key === key);
  const selectedKey = isEnabled(value) ? value : firstKey;
  const tabStop = isEnabled(focusedKey) ? focusedKey : selectedKey;
  const pill = variant === 'pill';
  const hasPanels = items.some((item) => item.content !== undefined);
  const tabId = (index: number) => `${id}-tab-${index}`;
  const panelId = (index: number) => `${id}-panel-${index}`;

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, item: MerachTabItem) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = enabled.indexOf(item);
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    let next: MerachTabItem;
    switch (event.key) {
      case 'Home': next = enabled[0]; break;
      case 'End': next = enabled[enabled.length - 1]; break;
      case 'ArrowRight': next = enabled[(index + (rtl ? -1 : 1) + enabled.length) % enabled.length]; break;
      case 'ArrowLeft': next = enabled[(index + (rtl ? 1 : -1) + enabled.length) % enabled.length]; break;
      default: return;
    }
    if (!next) return;
    event.preventDefault();
    listRef.current?.querySelectorAll<HTMLButtonElement>('button[role="tab"]')[items.indexOf(next)]?.focus();
    setValue(next.key);
  };

  return (
    <>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel ?? '选项卡'}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusedKey(undefined);
        }}
        className={cn(
          'max-w-full overflow-x-auto overflow-y-hidden',
          pill
            ? 'inline-flex w-fit items-center gap-1 rounded-[4px] bg-[var(--default)] p-1'
            : 'flex w-full items-center gap-6 border-b border-[var(--merach-gray-3)]',
          className,
        )}
        style={style}
      >
        {items.map((item, index) => {
          const active = item.key === selectedKey;
          return (
            <button
              key={item.key}
              id={tabId(index)}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={hasPanels ? panelId(index) : undefined}
              disabled={item.disabled}
              tabIndex={item.key === tabStop ? 0 : -1}
              onFocus={() => setFocusedKey(item.key)}
              onKeyDown={(event) => onKeyDown(event, item)}
              onClick={() => setValue(item.key)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap font-medium tracking-[-0.02em] transition-colors',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14C3FF]',
                pill ? 'h-8 rounded-[4px] px-3.5 text-[13px]' : 'relative h-10 px-0.5 text-[14px]',
                active
                  ? 'text-black dark:text-white'
                  : 'text-[var(--merach-gray-7)] hover:text-black dark:text-[var(--merach-gray-6)] dark:hover:text-white',
                active && pill && 'bg-[var(--surface)] shadow-[var(--surface-shadow)]',
                item.disabled && 'cursor-not-allowed opacity-40',
              )}
            >
              {item.label}
              {item.count !== undefined && (
                <span className={cn(
                  'tabular-nums',
                  pill
                    ? 'rounded-[4px] bg-[#14C3FF]/12 px-1.5 py-px text-[11px] text-[#006B99] dark:text-[#14C3FF]'
                    : 'text-[12px] text-[var(--merach-gray-7)] dark:text-[var(--merach-gray-6)]',
                )}>
                  {item.count}
                </span>
              )}
              {!pill && active && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-black dark:bg-white" />
              )}
            </button>
          );
        })}
      </div>
      {hasPanels && items.map((item, index) => (
        <div
          key={item.key}
          id={panelId(index)}
          role="tabpanel"
          aria-labelledby={tabId(index)}
          hidden={item.key !== selectedKey}
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </>
  );
};

Tabs.displayName = 'Merach.Tabs';
