import { useState } from 'react';
import { Check, ChevronRight, Plus } from 'lucide-react';
import { Checkbox } from '@/components/merach-ui';
import { ADDON_CATALOG, PACKAGE_GROUPS, type Accessory } from './data';
import { formatMoney } from './pricing';

export type AccessoryDetail = Accessory;
type Selection = Record<string, boolean>;
interface Props {
  selected: Selection;
  onChange: (ids: string[], enabled: boolean) => void;
  onDetail: (item: AccessoryDetail) => void;
}

export function PackageBuilder({ selected, onChange, onDetail }: Props) {
  const [open, setOpen] = useState<string | null>('gym');
  const selectedCount = ADDON_CATALOG.filter(({ id }) => selected[id]).length;

  function itemRow(item: Accessory) {
    return (
      <div key={item.id} className="flex min-h-14 items-center gap-2 border-t border-[#E5E5EA] py-2 text-black sm:gap-3">
        <Checkbox className="min-h-11 min-w-11 shrink-0 justify-center" checked={Boolean(selected[item.id])} onChange={enabled => onChange([item.id], enabled)} ariaLabel={`Add ${item.name}`} />
        <button type="button" aria-label={item.name} aria-haspopup="dialog" onClick={() => onDetail(item)}
          className="group flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[4px] text-left focus-visible:outline-2 focus-visible:outline-[#0077A8] sm:gap-3">
          <img src={item.img} loading="lazy" alt="" className="size-10 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain"/>
          <span className="min-w-0 flex-1">
            <span className="block text-sm leading-tight font-medium underline-offset-2 group-hover:underline">{item.name}</span>
            <span className="mt-1 block text-xs text-[#5F646A]">{formatMoney(item.price)}{item.note && ` · ${item.note}`}</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#5F646A] group-hover:text-[#0077A8]"/>
        </button>
      </div>
    );
  }

  return <section aria-label="Build your home gym" className="space-y-3">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-xl font-semibold tracking-tight text-black">Build your home gym</h2>
      <span className="text-xs text-[#5F646A]" aria-live="polite">{selectedCount ? `${selectedCount} selected` : 'Optional add-ons'}</span>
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
          <button type="button" disabled={complete} onClick={() => onChange(remaining.map(({ id }) => id), true)}
            className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-[#D9D9D6] px-3 text-sm font-semibold text-black hover:bg-[#F6F6F6] disabled:cursor-default disabled:text-[#066A50]">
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
