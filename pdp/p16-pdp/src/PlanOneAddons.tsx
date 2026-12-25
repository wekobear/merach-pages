import { useId, useRef, useState } from 'react';
import { Button, Carousel, Checkbox, InputNumber, Radio, RadioGroup } from '@/components/merach-ui';
import { Modal } from '@/components/merach-ui/Modal';
import { ADDON_CATALOG, PACKAGE_GROUPS, accessoryOption, type Accessory, type AccessoryOption } from './data';
import { addonGallery, addonName, artwork, asset } from './addonGallery';
import { accessoryGroups, type AccessoryChoice, type AccessorySelection } from './accessories';
import { formatMoney } from './pricing';
import './plan-one-addons.css';

interface Props {
  selected: AccessorySelection;
  onChange: (ids: string[], enabled: boolean) => void;
  onConfigure: (id: string, change: Partial<AccessoryChoice>) => void;
}

const groups = [
  { ...PACKAGE_GROUPS[0], name: 'Complete your home gym' },
  { ...PACKAGE_GROUPS[1], summary: 'Walking pad, air rower and exercise bike' },
  { key: 'all', name: `All individual add-ons (${ADDON_CATALOG.length})`, summary: '', items: ADDON_CATALOG },
];

export interface AddonControls {
  sku: AccessoryOption;
  choice?: AccessoryChoice;
  onCheck: (checked: boolean) => void;
  onSku: (skuId: string) => void;
  onQuantity: (quantity: number) => void;
}

// Browsing variants alone never adds a paid product to the selection.
export function useAddonOptions({ selected, onChange, onConfigure }: Props) {
  const [browsed, setBrowsed] = useState<Record<string, string>>({});
  const option = (item: Accessory) => accessoryOption(item, selected[item.id]?.skuId ?? browsed[item.id]);
  function add(items: Accessory[]) {
    onChange(items.map(item => item.id), true);
    for (const { id } of items) {
      if (browsed[id]) onConfigure(id, { skuId: browsed[id] });
    }
  }
  function controls(item: Accessory): AddonControls {
    const { id } = item;
    const choice = selected[id];
    const sku = option(item);
    return {
      sku, choice,
      onCheck(checked) {
        if (checked) return add([item]);
        if (item.alternatives) setBrowsed(prev => ({ ...prev, [id]: sku.id }));
        onChange([id], false);
      },
      onSku(skuId) {
        setBrowsed(prev => ({ ...prev, [id]: skuId }));
        if (choice) onConfigure(id, { skuId });
      },
      onQuantity: quantity => onConfigure(id, { quantity }),
    };
  }
  return { option, add, controls };
}

function DetailOptions({ item, sku, choice, onCheck, onSku }: AddonControls & { item: Accessory }) {
  return <div className="p2-detail-options">
    {accessoryGroups(item, sku).map(({ name, choices }) => (
      <div key={name}>
        <div className="p2-attribute">{name}</div>
        <RadioGroup className="p2-values" ariaLabel={name} variant="pill" value={sku.id} onChange={onSku}>
          {choices.map(({ id, label }) => (
            <Radio key={label} value={id} ariaLabel={label}>
              {name === 'Color' && <span className="p2-swatch" data-color={label} aria-hidden />}
              {label}
            </Radio>
          ))}
        </RadioGroup>
      </div>
    ))}
    <div className="p2-detail-summary">
      <Checkbox className="p2-include" checked={!!choice} onChange={onCheck}>Include in package</Checkbox>
      <div className="p2-detail-price" aria-live="polite" aria-atomic="true">
        {formatMoney(sku.price)}
        {item.originalPrice && item.originalPrice > sku.price && <del>{formatMoney(item.originalPrice)}</del>}
      </div>
    </div>
  </div>;
}

export function AddonOverview({ item, controls, editable = false, onClose }: {
  item: Accessory;
  controls: AddonControls;
  editable?: boolean;
  onClose: () => void;
}) {
  const id = useId();
  const { sku } = controls;
  const name = addonName(item);
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const slides = addonGallery(item, sku).map(({ src, alt }) => ({
    key: src,
    content: <div className="p1-addon-slide"><img src={src} alt={alt} draggable={false} /></div>,
  }));
  const step = (by: number) => setIndex(current => Math.max(0, Math.min(current + by, slides.length - 1)));
  return (
    <Modal open onDismiss={onClose} aria-labelledby={id} aria-describedby={`${id}-description`}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 open:flex backdrop:bg-black/50 backdrop:backdrop-blur-[4px]">
      <div className="p1-addon-dialog motion-safe:animate-[merach-zoom-in_160ms_cubic-bezier(0.22,1,0.36,1)]"
        onKeyDown={event => {
          if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement) return;
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
        <div className="p1-addon-dialog-header">
          Overview
          <button type="button" aria-label="Close" onClick={onClose}>
            <img src={asset('a5de6923d7cb5c23.svg')} alt="" />
          </button>
        </div>
        <div className="p1-addon-preview">
          <div className="p1-addon-track"
            onPointerDown={event => {
              touchStart.current = event.pointerType === 'touch' && event.isPrimary ? event.clientX : null;
            }}
            onPointerCancel={() => { touchStart.current = null; }}
            onPointerUp={event => {
              if (touchStart.current === null) return;
              const delta = event.clientX - touchStart.current;
              touchStart.current = null;
              if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
            }}>
            <Carousel locale="en" items={slides} activeIndex={index} onChange={setIndex} ariaLabel={`${name} photos`}
              aspectRatio="510 / 512" showArrows={false} showDots={false} loop={false} className="p1-addon-carousel" />
          </div>
          {/* Keep focus on the arrow at either end so the opposite key still works. */}
          <button type="button" aria-label="Previous photo" aria-disabled={index === 0} onClick={() => step(-1)}>
            <img src={asset('1e0308fd18dddfed.svg')} alt="" />
          </button>
          <button type="button" aria-label="Next photo" aria-disabled={index === slides.length - 1} onClick={() => step(1)}>
            <img src={asset('abc4459061771534.svg')} alt="" />
          </button>
        </div>
        <div>
          <h2 id={id}>{name}</h2>
          <p id={`${id}-description`}>{artwork[item.id].description ?? item.detail}</p>
          {editable && item.alternatives?.length ? <DetailOptions item={item} {...controls}
            onSku={skuId => { setIndex(0); controls.onSku(skuId); }} /> : null}
        </div>
      </div>
    </Modal>
  );
}

export function AddonSku({ item, sku, onSku }: {
  item: Accessory;
  sku: AccessoryOption;
  onSku: (skuId: string) => void;
}) {
  const name = addonName(item);
  return (
    <label className="p1-addon-sku">
      <span>{sku.note}</span>
      <select aria-label={`${item.optionLabel} for ${name}`} value={sku.id}
        onChange={event => onSku(event.currentTarget.value)}>
        {[item, ...(item.alternatives ?? [])].map(option =>
          <option key={option.id} value={option.id}>{option.note} · {formatMoney(option.price)}</option>
        )}
      </select>
    </label>
  );
}

function AddonRow({ item, sku, choice, onDetail, onCheck, onSku, onQuantity }: AddonControls & {
  item: Accessory;
  onDetail: () => void;
}) {
  const name = addonName(item);
  const price = formatMoney(sku.price);
  const thumb = sku.id === item.id ? artwork[item.id].photo : `addons/${sku.id}.webp`;
  const showNote = sku.note && !item.alternatives;
  return (
    <div className="p1-addon-row" data-product={artwork[item.id].kind} data-picked={!!choice}>
      <button type="button" className="p1-addon-photo" aria-label={`View ${name}`} aria-haspopup="dialog" onClick={onDetail}>
        <span><img src={asset(thumb)} alt="" loading="lazy" /></span>
      </button>
      <div className="p1-addon-main">
        <div className="p1-addon-info">
          <div>
            <button type="button" className="p1-addon-title" aria-haspopup="dialog" onClick={onDetail}>{name}</button>
            <p className="p1-addon-mobile-price">
              <span>{price}</span>{showNote && <>  ·  {sku.note}</>}
            </p>
          </div>
          <Checkbox checked={!!choice} onChange={onCheck} ariaLabel={`Add ${name}`} className="p1-addon-check" />
        </div>
        <button type="button" className="p1-addon-more" aria-label={`Learn more about ${name}`} aria-haspopup="dialog" onClick={onDetail}>
          Learn more
        </button>
      </div>
      {item.alternatives ? (
        <AddonSku item={item} sku={sku} onSku={onSku} />
      ) : <span className="p1-addon-spec">{sku.note}</span>}
      <span className="p1-addon-price">{price}</span>
      {choice && (
        <InputNumber className="p1-addon-quantity" size="lg" min={1} max={999} value={choice.quantity}
          ariaLabel={`Quantity for ${name}`} decreaseLabel={`Decrease quantity for ${name}`}
          increaseLabel={`Increase quantity for ${name}`} onChange={onQuantity} />
      )}
    </div>
  );
}

export default function PlanOneAddons(props: Props) {
  const { selected } = props;
  const { option, add, controls } = useAddonOptions(props);
  const id = useId();
  const [open, setOpen] = useState<string | null>('gym');
  const [detail, setDetail] = useState<Accessory | null>(null);
  return (
    <section className="p1-addons" aria-labelledby={id}>
      <div className="p1-addons-heading">
        <h2 id={id}>Build your home gym</h2>
        <span>Optional add-ons</span>
      </div>
      {groups.map(({ key, name, summary, items }) => {
        const expanded = open === key;
        const remaining = items.filter(item => !selected[item.id]);
        const picked = items.length - remaining.length;
        const complete = !remaining.length;
        const remainingCents = remaining.reduce((sum, item) => sum + Math.round(option(item).price * 100), 0);
        const panelId = `${id}-${key}`;
        return (
          <div key={key} className="p1-addon-group" data-group={key} data-active={expanded || picked > 0}>
            <button type="button" className="p1-addon-toggle" aria-expanded={expanded} aria-controls={panelId}
              onClick={event => {
                const trigger = event.currentTarget;
                setOpen(expanded ? null : key);
                // Collapsing a long group above the trigger can move the new list out of view.
                if (!expanded) requestAnimationFrame(() => trigger.scrollIntoView({ block: 'nearest' }));
              }}>
              <span className="p1-addon-group-copy">
                <strong>{name}</strong>
                {summary && <span>{summary}</span>}
              </span>
              {picked > 0 && <span className="p1-addon-count">
                {key === 'all' ? picked : `${picked}/${items.length}`}
              </span>}
            </button>
            <div id={panelId} hidden={!expanded} className="p1-addon-list">
              {expanded && <>
                {items.map(item => (
                  <AddonRow key={item.id} item={item} {...controls(item)} onDetail={() => setDetail(item)} />
                ))}
                <Button className="p1-addon-bulk" block aria-disabled={complete} onClick={() => { if (!complete) add(remaining); }}>
                  {complete ? 'All items selected' : `${picked ? 'Add remaining' : 'Select all'} · ${formatMoney(remainingCents / 100)}`}
                </Button>
              </>}
            </div>
          </div>
        );
      })}
      {detail && <AddonOverview item={detail} controls={controls(detail)} onClose={() => setDetail(null)} />}
    </section>
  );
}
