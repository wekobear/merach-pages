import { useId, useState } from 'react';
import { Check, ChevronRight, Plus } from 'lucide-react';
import { Checkbox, InputNumber } from '@/components/merach-ui';
import { accessoryOption, ADDON_CATALOG, PACKAGE_GROUPS, type Accessory } from './data';
import { formatMoney } from './pricing';

export interface AccessoryChoice {
  skuId: string;
  quantity: number;
}
export type AccessorySelection = Partial<Record<string, AccessoryChoice>>;
interface Props {
  selected: AccessorySelection;
  onChange: (ids: string[], enabled: boolean) => void;
  onConfigure: (id: string, change: Partial<AccessoryChoice>) => void;
  onDetail: (item: Accessory) => void;
}

function AccessoryRow({ item, choice, onChange, onConfigure, onDetail }: {
  item: Accessory;
  choice?: AccessoryChoice;
} & Pick<Props, 'onChange' | 'onConfigure' | 'onDetail'>) {
  const id = useId();
  const sku = accessoryOption(item, choice?.skuId);
  const showNote = sku.note && !(choice && item.alternatives);
  return (
    <div className="border-t border-[#E5E5EA] py-2 text-black">
      <div className="flex min-h-11 items-center gap-2 sm:gap-3">
        <Checkbox className="min-h-11 min-w-11 shrink-0 justify-center" checked={Boolean(choice)} onChange={enabled => onChange([item.id], enabled)} ariaLabel={`Add ${item.name}`} />
        <button type="button" aria-label={item.name} aria-haspopup="dialog" onClick={() => onDetail({ ...item, ...sku })}
          className="group flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[4px] text-left focus-visible:outline-2 focus-visible:outline-[#0077A8] sm:gap-3">
          <img src={sku.img} loading="lazy" alt="" className="size-10 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain"/>
          <span className="min-w-0 flex-1">
            <span className="block text-sm leading-tight font-medium underline-offset-2 group-hover:underline">{item.name}</span>
            <span className="mt-1 block text-xs text-[#5F646A]">{formatMoney(sku.price)}{showNote && ` · ${sku.note}`}</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#5F646A] group-hover:text-[#0077A8]"/>
        </button>
      </div>
      {choice && (
        <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-2 pb-1 ps-1 sm:ps-14">
          <div>
            <label htmlFor={id} className="mb-1 block text-xs font-medium text-[#5F646A]">Quantity</label>
            <InputNumber id={id} size="lg" className="purchase-quantity" min={1} max={999} value={choice.quantity}
              ariaLabel={`Quantity for ${item.name}`} decreaseLabel={`Decrease quantity for ${item.name}`}
              increaseLabel={`Increase quantity for ${item.name}`}
              onChange={quantity => onConfigure(item.id, { quantity })} />
          </div>
          {item.alternatives && (
            <label className="min-w-[min(100%,9rem)] flex-1">
              <span className="mb-1 block text-xs font-medium text-[#5F646A]">{item.optionLabel}</span>
              <select aria-label={`${item.optionLabel} for ${item.name}`} value={sku.id}
                className="h-[46px] w-full rounded-[4px] border border-[#D9D9D6] bg-white px-2 text-sm text-black focus-visible:outline-2 focus-visible:outline-[#0077A8]"
                onChange={event => onConfigure(item.id, { skuId: event.currentTarget.value })}>
                {[item, ...item.alternatives].map(option => <option key={option.id} value={option.id}>{option.note}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
    </div>
  );
}

export function PackageBuilder({ selected, onChange, onConfigure, onDetail }: Props) {
  const [open, setOpen] = useState<string | null>('gym');
  const selectedCount = ADDON_CATALOG.filter(({ id }) => selected[id]).length;
  function itemRow(item: Accessory) {
    return <AccessoryRow key={item.id} item={item} choice={selected[item.id]}
      onChange={onChange} onConfigure={onConfigure} onDetail={onDetail} />;
  }

  return <section aria-label="Build your home gym" className="space-y-3">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-xl font-semibold tracking-tight text-black">Build your home gym</h2>
      <span className="text-xs text-[#5F646A]">{selectedCount ? `${selectedCount} selected` : 'Optional add-ons'}</span>
    </div>
    {PACKAGE_GROUPS.map(({ key, name, items, summary }) => {
      const expanded = open === key;
      const picked = items.filter(({ id }) => selected[id]).length;
      const remaining = items.filter(({ id }) => !selected[id]);
      const complete = remaining.length === 0;
      const remainingPrice = remaining.reduce((total, item) => total + item.price, 0);
      return <div key={key} className={`overflow-hidden rounded-[6px] border ${complete ? 'border-[#0077A8]' : 'border-[#D9D9D6]'}`}>
        <button className="flex w-full cursor-pointer items-center gap-3 p-3 text-left sm:p-4" type="button"
          aria-expanded={expanded} aria-controls={`package-${key}`} onClick={() => setOpen(expanded ? null : key)}>
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-black">{name}</span>
            <span className="mt-0.5 block text-xs leading-snug text-[#5F646A]">{summary}</span></span>
          {picked > 0 && <span aria-label={`${picked} selected`} className="shrink-0 rounded-[4px] bg-[#E8F6FB] px-1.5 py-1 text-xs font-semibold text-[#006289]">{picked}/{items.length}</span>}
          <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#D9D9D6] text-black">
            <Plus size={18} className={`transition-transform duration-200 ease-out motion-reduce:transition-none ${expanded ? 'rotate-45' : 'rotate-0'}`} />
          </span>
        </button>
        <div hidden={!expanded} id={`package-${key}`} className="px-3 pb-3 sm:px-4">
          {items.map(itemRow)}
          <button type="button" aria-disabled={complete} onClick={() => { if (!complete) onChange(remaining.map(({ id }) => id), true); }}
            className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-[#D9D9D6] px-3 text-sm font-semibold text-black hover:bg-[#F6F6F6] aria-disabled:cursor-default aria-disabled:text-[#066A50]">
            {complete ? <Check size={15}/> : <Plus size={15}/>}
            {complete ? 'All items selected' : `${picked ? 'Add remaining' : 'Select all'} · ${formatMoney(remainingPrice)}`}
          </button>
        </div>
      </div>;
    })}
    <details className="border-b border-[#E5E5EA] pb-1">
      <summary className="cursor-pointer py-3 text-sm font-medium text-[#0077A8]">All individual add-ons ({ADDON_CATALOG.length})</summary>
      {PACKAGE_GROUPS.map(group => <div key={group.name} className="mb-3">
        <h3 className="bg-[#F6F6F6] px-2.5 py-2 text-xs font-semibold text-black">{group.name}</h3>
        {group.items.map(itemRow)}
      </div>)}
    </details>
  </section>;
}
