import { memo, useEffect, useRef, useState } from 'react';
import { Toast } from '@/components/merach-ui';
import { VARIANTS, type VariantKey } from './data';
import { cartQuantity, formatMoney, quote } from './pricing';
import { type PlanProps, type useSetup, usePurchaseFeedback, useStickyCTA } from './purchase';
import { BoxGrid, Comparison, ReviewCards, SpecsAndFAQ } from './Sections';
import PlanOneGallery from './PlanOneGallery';
import PlanOneAddons from './PlanOneAddons';
import PackageBuilder from './PackageBuilder';
import { addOnLabel, selectedAccessories, type AccessorySelection } from './accessories';
import { addonName } from './addonGallery';
import { art, Icon, ProductOffer, Support } from './PlanOneOffer';
import { PurchaseActions, PurchaseBar } from './PurchaseActions';
import './plan-one.css';

const navigation = [
  ['offer', 'Christmas special'], ['overview', 'P16 overview'], ['box', 'In the box'], ['specs', 'Specs'],
];
const models = ['pro', 'elite'] as const;
const photos = { pro: art + 'e0fcefbed13b18a5.png', elite: art + 'c334cd7a5968ec58.png' };
const system = { pro: 'Plate-loaded', elite: 'Dual 145 lb stacks' };

function Header({ planSwitcher, count, onCart, activeAnchor }: Pick<PlanProps, 'planSwitcher'> & { activeAnchor: string; count: number; onCart: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  function closeMenu() {
    if (expanded) menu.current?.focus({ preventScroll: true });
    setExpanded(false);
  }
  return <header className="p1-header" onKeyDown={event => { if (event.key === 'Escape') closeMenu(); }}>
    <div className="p1-announcement">
      <div className="p1-width">
        <a href="#offer">Christmas special · save up to $200 on your P16 setup</a>
        <span>Free shipping on eligible orders</span><span>United States (English / USD)</span>
      </div>
      <a href="#offer">🎄The Christmas sale is here! Save on gifts they'll love.💗 |<br />Shop Now &gt;&gt;</a>
    </div>
    <div className="p1-navbar p1-width">
      <button ref={menu} className="p1-menu" aria-label="Menu and design plans" aria-controls="p1-nav" aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}><img src={art + '579f126e6ddab28d.svg'} alt="" /></button>
      <a className="p1-logo" href="https://wekobear.github.io/merach-pages/" aria-label="MERACH preview hub">
        <Icon mobile="e12c853fae79ca06.svg" desktop="0c189eb434c8873b.svg" alt="MERACH" />
      </a>
      <nav id="p1-nav" aria-label="P16 navigation" data-open={expanded} onClick={closeMenu}>
        {navigation.map(([id, label]) => <a href={'#' + id} key={id} aria-current={activeAnchor === id ? 'location' : undefined}>{label}</a>)}
        {planSwitcher}
      </nav>
      <div className="p1-tools">
        <a aria-label="Search MERACH" href="https://merachfit.com/search" target="_blank" rel="noreferrer">
          <img src={art + '4dc4a72fe1cd91d6.svg'} alt="" />
        </a>
        <button onClick={onCart} aria-label={`Cart (${count})`}>
          <Icon mobile="2426a884a215e6a5.svg" desktop="9b98d5a2c5fb6ee8.svg" />
          <span>Cart ({count})</span>{count > 0 && <b>{count}</b>}
        </button>
        <a aria-label="MERACH account" href="https://merachfit.com/account" target="_blank" rel="noreferrer">
          <img src={art + '159e612c19709411.svg'} alt="" />
        </a>
      </div>
    </div>
  </header>;
}

function ModelPicker({ variant, onSelect }: { variant: VariantKey; onSelect: (key: VariantKey) => void }) {
  return <section role="radiogroup" aria-labelledby="p1-choose">
    <h2 id="p1-choose">Choose your model.</h2>
    {models.map(key => {
      const model = VARIANTS[key];
      const selected = key === variant;
      return <label className="p1-model" key={key}>
        <input type="radio" name="p1-model" value={key} checked={selected} onChange={() => onSelect(key)} />
        <span className="p1-system">{system[key]}</span>
        <span className="p1-configuration">
          <img src={photos[key]} alt="" />
          <span><strong>MERACH {model.name}</strong>USD {formatMoney(model.price)}</span>
          {selected ? <Icon mobile="d56f59ae58efa577.svg" desktop="808447945e61a045.svg" /> : <span className="p1-unchecked" />}
        </span>
        <span className="p1-spec"><span>{model.shortSpec.split(' · ')[0]}</span>{model.subSpec}</span>
      </label>;
    })}
  </section>;
}

function FreeGifts() {
  return <section>
    <h2>Free gifts · $129.98 value</h2>
    <div className="p1-gifts">
      <img src={art + 'fb8314b1668adad7.png'} alt="" loading="lazy" />
      <div><strong>Two free gifts</strong>Hip abduction seat and barbell collars<span>Included with the P16</span></div>
      <Icon mobile="d56f59ae58efa577.svg" desktop="e256da35ec80551a.svg" />
    </div>
  </section>;
}

const Specifications = memo(function Specifications() {
  return <div className="p1-information pdp-sections">
    <section data-space="large" data-anchor id="overview"><h2>P16 overview</h2><Comparison /></section>
    <section data-anchor id="box"><h2>In the box</h2><BoxGrid /></section>
    <section data-anchor id="specs"><h2>Specs &amp; FAQ</h2><SpecsAndFAQ /></section>
    <section id="reviews"><h2>Reviews</h2><ReviewCards /></section>
  </div>;
});

export default function ProductPage({ plan, setup, planSwitcher, onReady, onSubtotal }: PlanProps & {
  plan: 'plan1' | 'plan2';
  setup: ReturnType<typeof useSetup>;
}) {
  const { variant, setVariant, machineCount, setMachineCount, selectedAcc, setSelectedAcc,
    selectedItems, selectAccessories, configureAccessory } = setup;
  const { atcRef, sticky, activeAnchor } = useStickyCTA(onReady);
  const { toast, triggerToast, closeToast } = usePurchaseFeedback();
  const model = VARIANTS[variant];
  const { price, discount, threshold } = quote(variant, selectedItems);
  const count = plan === 'plan1' ? cartQuantity(machineCount, selectedAcc) : machineCount;
  const name = 'MERACH ' + model.name;
  const hasPackage = plan === 'plan2' && selectedItems.length > 0;
  const extras = addOnLabel(selectedItems);
  const description = hasPackage ? `${extras} · Includes both free gifts` : model.shortSpec + ' · ' + model.subSpec;
  useEffect(() => {
    onSubtotal(`${name} · Configured subtotal ${formatMoney(price)} · Before coupon`);
  }, [name, price, onSubtotal]);

  function feedback(items = selectedItems) {
    const summary = plan === 'plan2' && items.length ? addOnLabel(items) : model.packages;
    return `${formatMoney(quote(variant, items).price)} before coupon · ${summary} · Curbside delivery`;
  }
  function addToCart(draft?: AccessorySelection) {
    if (draft) setSelectedAcc(draft);
    setMachineCount(previous => previous + 1);
    triggerToast(name + ' added to cart', feedback(draft ? selectedAccessories(draft) : selectedItems));
  }
  const actions = <PurchaseActions onCart={() => addToCart()}
    onBuy={() => triggerToast(name + ' · Checkout preview', feedback())} />;

  return <div data-pdp={plan} className="p16-one tabular-nums">
    <Header activeAnchor={activeAnchor} planSwitcher={planSwitcher} count={count} onCart={() => triggerToast('Shopping cart', `${count} item(s) in cart.`)} />
    <main className="p1-width">
      <div id="buy">
        <div className="p1-media"><PlanOneGallery key={variant} variant={variant} /></div>
        <div className="p1-configure">
          <ProductOffer variant={variant} showPackages={plan === 'plan2'} />
          <div className="p1-models">
            <ModelPicker variant={variant} onSelect={setVariant} />
            {plan === 'plan2' && <PackageBuilder variant={variant} photo={photos[variant]}
              selected={selectedAcc} onAddToCart={addToCart} />}
            <FreeGifts />
          </div>
          {plan === 'plan1' && <PlanOneAddons selected={selectedAcc}
            onChange={selectAccessories} onConfigure={configureAccessory} />}
          <section className="p1-selection">
            <h2>Your selection.</h2>
            <div className="p1-order">
              <div className="p1-order-model">
                <img src={photos[variant]} alt="" />
                <div><strong>{name}</strong>Includes both free gifts</div>
              </div>
              {selectedItems.length > 0 && <ul>
                {selectedItems.map(({ item, note, price, quantity }) => <li key={item.id}>
                  <div>{addonName(item)}<span>{note} ×{quantity}</span></div>
                  <span>{formatMoney(price * quantity)}</span>
                </li>)}
              </ul>}
              <div className="purchase-label">Configured subtotal · Before coupon</div>
              <div className="p1-price">
                <strong>{formatMoney(price)}</strong>
                <span className="purchase-saving">Save ${discount} with code</span>
              </div>
              <div className="p1-shipping">
                <Icon mobile="6c3c7fe8c7a4ab92.svg" desktop="65ca64c5b96ef390.svg" />
                Curbside delivery · Contiguous U.S. · {hasPackage && 'Machine in '}{model.packages}
              </div>
              <div ref={atcRef}>{actions}</div>
            </div>
          </section>
          <Support variant={variant} discount={discount} threshold={threshold} />
        </div>
      </div>
      <Specifications />
    </main>
    <PurchaseBar plan={plan} sticky={sticky} model={name} description={description} price={price} discount={discount}>
      {actions}
    </PurchaseBar>
    <Toast closeLabel="Dismiss notification" className="purchase-toast" open={toast.open} onClose={closeToast} title={toast.title} description={toast.desc} />
  </div>;
}
