import { useId, useState } from 'react';
import { CirclePlus, Pencil, SlidersHorizontal, X, ZoomIn } from 'lucide-react';
import { Button, Checkbox, InputNumber } from '@/components/merach-ui';
import { Modal } from '@/components/merach-ui/Modal';
import { ADDON_CATALOG, PACKAGE_GROUPS, VARIANTS,
  type Accessory, type VariantKey } from './data';
import { addonName, artwork, asset } from './addonGallery';
import { addOnLabel, selectedAccessories, type AccessorySelection } from './accessories';
import { AddonOverview, AddonSku, useAddonOptions, type AddonControls } from './PlanOneAddons';
import { formatMoney, quote } from './pricing';
import { useAccessorySelection } from './purchase';
import './package-builder.css';

interface Props {
  variant: VariantKey;
  photo: string;
  selected: AccessorySelection;
  onAddToCart: (selection: AccessorySelection) => void;
}

const thumb = (id: string) => asset(`addons/${id}.webp`);

function Option({ item, sku, choice, onCheck, onSku, onQuantity, onPreview }: AddonControls & {
  item: Accessory;
  onPreview: () => void;
}) {
  const { id, originalPrice } = item;
  const name = artwork[id].shortName ?? addonName(item);
  return (
    <div className="p2-option" data-product={artwork[id].kind} data-picked={!!choice}>
      <div className="p2-option-main">
        <button type="button" className="p2-photo" onClick={onPreview} aria-haspopup="dialog" aria-label={`View ${name}`}>
          <img src={thumb(sku.id)} alt="" />
          <ZoomIn size={14} aria-hidden />
        </button>
        <div className="p2-info">
          <button type="button" className="p2-title" aria-haspopup="dialog" onClick={onPreview}>{name}</button>
          {(!choice || !item.alternatives) && <span className="p2-note">{sku.note}</span>}
          <span className="p2-unit">
            {formatMoney(sku.price)}
            {originalPrice && originalPrice > sku.price && <del>{formatMoney(originalPrice)}</del>}
          </span>
        </div>
        <Checkbox className="p2-check" ariaLabel={`Add ${name}`} checked={!!choice} onChange={onCheck} />
      </div>
      {choice && <div className="p2-controls">
        {item.alternatives
          ? <AddonSku item={item} sku={sku} onSku={onSku} />
          : <span>Quantity</span>}
        <InputNumber className="purchase-quantity" size="lg" min={1} max={999} value={choice.quantity}
          ariaLabel={`Quantity for ${name}`} decreaseLabel={`Decrease quantity for ${name}`}
          increaseLabel={`Increase quantity for ${name}`}
          onChange={onQuantity} />
      </div>}
    </div>
  );
}

function PackageDesigner({ variant, photo, selected, onAddToCart, onClose }: Props & { onClose: () => void }) {
  const title = useId();
  const model = VARIANTS[variant];
  // Draft changes always replace immutable selections. Dismissing unmounts the draft.
  const draft = useAccessorySelection(selected);
  const { controls } = useAddonOptions({
    selected: draft.selectedAcc, onChange: draft.selectAccessories, onConfigure: draft.configureAccessory,
  });
  const [detail, setDetail] = useState<Accessory | null>(null);
  const { selectedItems } = draft;
  const { price, discount } = quote(variant, selectedItems);
  return (
    <Modal open onDismiss={onClose} aria-labelledby={title} className="p2-designer">
      <div className="p2-panel motion-safe:animate-[merach-zoom-in_160ms_cubic-bezier(0.22,1,0.36,1)]">
        <header className="p2-header">
          <h2 id={title}>Build your home gym</h2>
          <Button variant="ghost" aria-label="Close package designer" onClick={onClose}><X size={22} aria-hidden /></Button>
        </header>
        <div className="p2-preview">
          <img className="p2-machine" src={photo} alt="" />
          <div className="p2-base">
            <strong>MERACH {model.name}</strong>
            <span>{formatMoney(model.price)}<span> · Includes both free gifts</span></span>
          </div>
          {selectedItems.length > 0 && <ul className="p2-lineup" aria-label="Selected add-ons">
            {selectedItems.map(({ item, sku, quantity }) => (
              <li key={item.id} data-kind={artwork[item.id].kind}>
                <img src={thumb(sku.id)} alt={`${quantity} × ${addonName(item)}, ${sku.note}`} />
                {quantity > 1 && <span aria-hidden>×{quantity}</span>}
              </li>
            ))}
            {selectedItems.length > 3 && <li className="p2-more">+{selectedItems.length - 2}</li>}
          </ul>}
        </div>
        <div className="p2-catalog">
          {PACKAGE_GROUPS.map(group => (
            <section key={group.key}>
              <h3>{group.key === 'gym' ? 'Strength & flooring' : group.name}</h3>
              <div className="p2-grid">
                {group.items.map(item =>
                  <Option key={item.id} item={item} {...controls(item)} onPreview={() => setDetail(item)} />)}
              </div>
            </section>
          ))}
        </div>
        <footer className="p2-footer">
          <div className="p2-total" aria-live="polite" aria-atomic="true">
            <span>{model.name} {selectedItems.length ? `+ ${addOnLabel(selectedItems)}` : 'only'} · Before coupon</span>
            <div><strong>{formatMoney(price)}</strong><span className="purchase-saving">Save ${discount} with code</span></div>
          </div>
          <div className="p2-actions">
            <Button size="lg" block onClick={() => onAddToCart(draft.selectedAcc)}>Add to cart</Button>
          </div>
        </footer>
      </div>
      {detail && <AddonOverview editable item={detail} controls={controls(detail)} onClose={() => setDetail(null)} />}
    </Modal>
  );
}

export default function PackageBuilder({ variant, photo, selected, onAddToCart }: Props) {
  const [open, setOpen] = useState(false);
  const model = VARIANTS[variant];
  const lines = selectedAccessories(selected);
  const custom = lines.length > 0;
  function addToCart(selection: AccessorySelection) {
    onAddToCart(selection);
    setOpen(false);
  }
  return (
    <section className="p2-packages" id="packages" aria-labelledby="package-title">
      <h2 id="package-title">Choose your package.</h2>
      <button type="button" data-package="custom" aria-pressed={custom} aria-haspopup="dialog"
        onClick={() => setOpen(true)}>
        <span className="p2-tune"><SlidersHorizontal size={30} strokeWidth={1.6} aria-hidden /></span>
        <span className="p2-copy">
          <strong>Build your own package</strong>
          {custom ? <>
            <span>{model.name} + {addOnLabel(lines)} · Edit package</span>
            <b>{formatMoney(quote(variant, lines).price)}</b>
          </> : <span>Mix and match {ADDON_CATALOG.length} strength and cardio add-ons.</span>}
        </span>
        {custom ? <Pencil size={20} aria-hidden /> : <CirclePlus size={24} aria-hidden />}
      </button>
      {open && <PackageDesigner variant={variant} photo={photo} selected={selected}
        onAddToCart={addToCart} onClose={() => setOpen(false)} />}
    </section>
  );
}
