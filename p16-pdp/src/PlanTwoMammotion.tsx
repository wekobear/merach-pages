import { memo, useCallback, useState } from 'react';
import {
  CreditCard,
  DraftingCompass,
  FileText,
  Gift,
  Headphones,
  Scaling,
  SlidersVertical,
  TicketPercent,
  Truck,
  Weight,
} from 'lucide-react';
import {
  Button,
  Collapse,
  Dialog,
  Link,
  Price,
  Rate,
  Tag,
  Toast,
} from '@/components/merach-ui';
import type {
  MerachCollapseItem,
} from '@/components/merach-ui';
import { BoxGrid, Comparison, PlanHeader, ReviewCards, SpecsAndFAQ } from './Sections';
import ComparisonExplorer from './ComparisonExplorer';
import { PackageBuilder, type AccessoryChoice, type AccessorySelection } from './PackageBuilder';
import { GiftImage } from './GiftImage';
import { ProductMedia } from './ProductMedia';
import { accessoryOption, ADDON_CATALOG, GALLERY, GIFTS, VARIANTS } from './data.ts';
import type { Accessory, VariantKey } from './data.ts';
import { PRODUCT_TITLE, REVIEW_SUMMARY } from './productData';
import { formatMoney, openOfferForm, quote } from './pricing.ts';
import { usePurchaseFeedback, type PlanProps } from './purchase';

const productHighlights = [
  { icon: DraftingCompass, text: 'Quick-Tilt™ switches between vertical and 7° Smith bar paths without tools.' },
  { icon: Weight, text: 'The 3 × 3 in steel frame supports up to 2,000 lb.' },
  { icon: SlidersVertical, text: 'Independent 2:1 cable systems use aluminum pulleys with 31 height settings.' },
  { icon: Scaling, text: 'Seven workout stations share a 38 sq ft footprint.' },
];

export default function PlanTwo({ planSwitcher }: PlanProps) {
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [selectedAcc, setSelectedAcc] = useState<AccessorySelection>({});
  const [activeAnchor, setActiveAnchor] = useState<string>('overview');
  const [cartCount, setCartCount] = useState<number>(0);
  const [accModal, setAccModal] = useState<Accessory | null>(null);
  const { toast, triggerToast, closeToast } = usePurchaseFeedback();
  const activeVariant = VARIANTS[variant];
  const selectedItems = ADDON_CATALOG.flatMap(item => {
    const choice = selectedAcc[item.id];
    return choice ? [{ price: accessoryOption(item, choice.skuId).price, quantity: choice.quantity }] : [];
  });
  const { price: grandTotal, accessories: accessoriesTotal, discount, threshold } = quote(variant, selectedItems);
  const { monthly } = quote(variant, []);

  function selectAccessories(ids: string[], enabled: boolean) {
    setSelectedAcc(previous => {
      const next = { ...previous };
      for (const id of ids) {
        if (enabled) next[id] ??= { skuId: id, quantity: 1 };
        else delete next[id];
      }
      return next;
    });
  }

  function configureAccessory(id: string, change: Partial<AccessoryChoice>) {
    setSelectedAcc(previous => {
      const choice = previous[id];
      return choice ? { ...previous, [id]: { ...choice, ...change } } : previous;
    });
  }

  const handleAddToCart = (mode: 'cart' | 'buy') => {
    setCartCount((c) => c + 1);
    triggerToast(
      mode === 'buy' ? 'Your P16 setup' : `MERACH ${activeVariant.name} added to cart`,
      `${formatMoney(grandTotal)} before bundle savings · ${activeVariant.packages}`
    );
  };

  const policyCollapse: MerachCollapseItem[] = [
    {
      key: 'shipping',
      title: (
        <span className="p16-policy-title text-sm font-medium text-black">
          <Truck aria-hidden="true" className="size-4 text-[#5F646A]" />
          <span>Free shipping · 30-day returns · lifetime frame warranty</span>
        </span>
      ),
      content: <p className="p16-policy-body">Eligible orders ship free to the contiguous U.S. Large equipment is delivered curbside. Eligible returns require approval within 30 days of delivery. The P16 frame is covered for life and parts for two years.</p>,
    },
    {
      key: 'promo',
      title: (
        <span className="p16-policy-title text-sm font-medium text-black">
          <Gift aria-hidden="true" className="size-4 text-[#5F646A]" />
          <span>Bundle &amp; save more</span>
        </span>
      ),
      content: (
        <div className="p16-policy-body flex flex-col items-start gap-2 text-sm text-[#5F646A]">
          <span>Spend $1,500 to save $100, $2,500 to save $150, or $3,500 to save $200. Request your offer by email.</span>
          <Button
            variant="outline"
            size="sm"
            icon={<TicketPercent className="h-3.5 w-3.5" />}
            onClick={() => openOfferForm(variant)}
          >
            Get offer
          </Button>
        </div>
      ),
    },
  ];

  const handleSelectFromCompare = useCallback((next: VariantKey) => {
    setVariant(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#18181B] pb-24">

      <div className="bg-[#040507] px-4 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 md:px-6">
          <span className="font-medium text-white/95">Christmas special · save up to $200 on your P16 setup</span>
          <div className="hidden items-center gap-4 text-white/80 sm:flex">
            <span>Free shipping on eligible orders</span>
            <span className="text-white/60">|</span>
            <span>United States (English / USD)</span>
          </div>
        </div>
      </div>

      <PlanHeader planSwitcher={planSwitcher} cartCount={cartCount}
        compact onCart={() => triggerToast('Shopping cart', `${cartCount} item(s) in cart.`)} />

      <main id="p2-top" className="mx-auto max-w-[1360px] px-4 md:px-9">
        <section id="p2-buy" className="grid grid-cols-1 items-start gap-10 py-8 lg:grid-cols-12 lg:gap-14 lg:py-12">

          <ProductMedia key={variant} variant={variant} />

          <div className="space-y-7 lg:col-span-5">

            <div>
              <div className="mb-1.5 text-xs font-semibold tracking-[0.08em] text-[#D32F2F]">New release · Christmas special</div>
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-black sm:text-[40px] sm:leading-[1.1]">{PRODUCT_TITLE}</h1>
              <p className="mt-1 text-base text-[#5F646A]">Switch between vertical and 7° Smith bar paths with one pull.</p>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#5F646A]">
                <Rate value={REVIEW_SUMMARY.rating} allowHalf readOnly size="sm" ariaLabel={`${REVIEW_SUMMARY.rating} out of 5 stars`} />
                <span className="font-semibold text-black">{REVIEW_SUMMARY.rating.toFixed(1)}</span>
                <Link href="#p2-reviews" variant="default" className="text-xs">{REVIEW_SUMMARY.count} reviews</Link>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Price
                  price={activeVariant.price}
                  symbol="$"
                  size="xl"
                  tone="default"
                />
                <span className="rounded-[4px] bg-[#D32F2F] px-2.5 py-1 text-xs font-semibold text-white">Save ${discount} with code</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[#5F646A]">
                <CreditCard className="h-4 w-4 shrink-0"/>
                <span>Pay over time · <strong className="font-semibold text-black">{formatMoney(monthly)} today</strong> (25%) · <Link href="https://merachfit.com/pages/flex-hsa-fsa" variant="brand" className="text-xs">HSA/FSA eligible</Link></span>
              </div>
            </div>

            <div aria-label="Bundle savings coupon" className="flex overflow-hidden rounded-[6px] bg-[#18181B] text-white">
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 py-1.5 max-[359px]:flex-nowrap sm:gap-x-3 sm:gap-y-1.5 sm:px-4 sm:py-3.5">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#D32F2F] max-[359px]:hidden sm:size-8"><TicketPercent aria-hidden="true" className="size-3.5 sm:size-[18px]"/></span>
                  <strong className="whitespace-nowrap text-lg leading-none font-bold tracking-tight sm:text-[clamp(1.4rem,2.2vw,2.125rem)]">${discount} off</strong>
                </div>
                <div className="text-[11px] leading-tight sm:text-xs">
                  <div className="font-semibold">Bundle &amp; save more</div>
                  <div className="mt-0.5 text-white/80 sm:mt-1">Spend ${threshold.toLocaleString('en-US')}+</div>
                </div>
              </div>
              <button type="button" onClick={() => openOfferForm(variant)} aria-label="Get your bundle offer by email"
                className="p16-ticket-action relative flex min-h-11 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 border-l border-dashed border-white/70 bg-[#D32F2F] px-2.5 text-white hover:bg-[#B62424] focus-visible:outline-2 focus-visible:-outline-offset-4 sm:min-h-14 sm:px-4">
                <span className="text-[13px] leading-tight font-bold sm:text-sm">Get code</span>
                <span className="text-[11px] font-medium">Email offer</span>
              </button>
            </div>

            <div className="rounded-[6px] bg-[#F6F6F6] p-5">
              <ul aria-label="Product highlights" className="space-y-2.5 text-xs leading-5 text-[#18181B]">
                {productHighlights.map(({ icon: Icon, text }) => (
                  <li key={text} className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-x-2">
                    <span aria-hidden="true" className="grid size-6 place-items-center text-[#0077A8]">
                      <Icon size={18} strokeWidth={1.75} />
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                <Link href="#p2-overview" variant="brand" className="text-xs font-medium">Learn more</Link>
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-semibold text-black">Model</h2>
              <div className="space-y-3">
                {(['pro', 'elite'] as VariantKey[]).map((key) => {
                  const item = VARIANTS[key];
                  const selected = variant === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setVariant(key)}
                      className={`merach-card-hover-shadow w-full cursor-pointer rounded-[6px] border p-4 text-left transition-all ${
                        selected
                          ? 'border-2 border-[#0077A8] bg-[#14C3FF]/[0.04]'
                          : 'border-[#E5E5EA] bg-white hover:border-[#0077A8]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                        <div>
                          <div className="text-sm font-semibold text-black">MERACH {item.name}</div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="text-sm font-semibold text-black tabular-nums">
                              ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-[4px] bg-[#B93812]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B93812]">{key === 'elite' ? 'Dual 145 lb stacks' : 'Plate-loaded'}</span>
                      </div>
                      <div className="mt-2 text-xs text-[#5F646A]">{item.shortSpec} · {item.subSpec}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-black">Free gifts · $129.98 value</h2>
                <span className="text-xs text-[#066A50] font-medium">Both included</span>
              </div>
              <div className="space-y-2.5">
                {GIFTS.map(gift => (
                  <div key={gift.id} className="flex w-full items-center gap-3.5 rounded-[6px] border border-[#E5E5EA] bg-white p-3.5 text-left">
                    <GiftImage gift={gift} className="h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-black">{gift.name}</div>
                      <div className="mt-0.5 text-xs text-[#5F646A]">{gift.desc}</div>
                    </div>
                    <span className="text-xs font-semibold text-[#066A50]">Free</span>
                  </div>
                ))}
              </div>
            </div>

            <PackageBuilder selected={selectedAcc} onDetail={setAccModal} onChange={selectAccessories} onConfigure={configureAccessory} />

            <div className="rounded-[6px] bg-[#F6F6F6] p-5">
              <div className="flex items-center gap-3.5 border-b border-[#E5E5EA] pb-4">
                <img loading="lazy" decoding="async"
                  src={GALLERY[variant === 'pro' ? 0 : 1].thumb}
                  alt="Selected P16"
                  className="h-12 w-12 rounded-[4px] bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-black">MERACH {activeVariant.name}</div>
                  <div className="mt-0.5 text-xs text-[#5F646A]">
                    {accessoriesTotal > 0
                      ? `Selected accessories · ${formatMoney(accessoriesTotal)}`
                      : 'Includes both free gifts'}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Price price={grandTotal} symbol="$" size="lg" tone="default" />
                  <span className="rounded-[4px] bg-[#D32F2F] px-2 py-0.5 text-[11px] font-semibold text-white">Save ${discount} with code</span>
                </div>
                <p className="mt-1.5 text-xs text-[#5F646A]">
                  Curbside delivery · <strong className="font-medium text-black">Contiguous U.S.</strong> ·{' '}
                  {activeVariant.packages.split(' (')[0]}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    block
                    onClick={() => handleAddToCart('cart')}
                    className="bg-white"
                  >
                    Add to cart
                  </Button>
                  <Button variant="primary" size="lg" block onClick={() => handleAddToCart('buy')}>
                    Buy now
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <Collapse className="p16-policies" items={policyCollapse} accordion />
              <div className="flex items-center gap-2.5 border-b border-[#E5E5EA] pb-4 text-sm font-medium text-black">
                <Headphones className="h-4 w-4 text-[#5F646A]" />
                <a href="https://merachfit.com/pages/merach-smith-assembly" className="hover:underline">Professional assembly available</a>
              </div>
              <div className="grid grid-cols-[1rem_minmax(0,1fr)] items-center gap-x-2 gap-y-2.5">
                <CreditCard aria-hidden="true" className="size-4 text-[#5F646A]" />
                <h3 className="text-xs font-semibold text-black">Payment methods</h3>
                <div className="col-start-2 flex flex-wrap gap-1.5">
                  {['Klarna', 'HSA / FSA', 'Visa', 'Mastercard', 'PayPal', 'Apple Pay'].map((m) => (
                    <span
                      key={m}
                      className="rounded-[4px] border border-[#E5E5EA] bg-[#F6F6F6] px-2.5 py-1 text-[11px] font-medium text-[#5F646A]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className="sticky top-16 z-30 border-y border-[#E5E5EA] bg-white">
        <div className="mx-auto flex max-w-[1360px] items-center justify-start gap-8 overflow-x-auto sm:justify-center px-4">
          {[
            { id: 'overview', label: 'Overview', href: '#p2-overview' },
            { id: 'compare', label: 'PRO vs ELITE', href: '#p2-compare' },
            { id: 'box', label: 'In the box', href: '#p2-box' },
            { id: 'specs', label: 'Specs & FAQ', href: '#p2-specs' },
            { id: 'reviews', label: 'Reviews', href: '#p2-reviews' },
          ].map((tab) => {
            const active = activeAnchor === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                onClick={() => setActiveAnchor(tab.id)}
                className={`whitespace-nowrap border-b-2 py-3.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border-[#0077A8] text-[#0077A8]'
                    : 'border-transparent text-[#5F646A] hover:text-black'
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </div>
      </div>

      <PlanTwoDetails onSelectVariant={handleSelectFromCompare} />

      <div data-sticky-bar="plan2" className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#D9D9D6] bg-white shadow-[0_-4px_16px_0_rgba(156,164,172,0.18)]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3.5 md:px-9">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-black">MERACH {activeVariant.name}</div>
            <div className="hidden text-xs text-[#5F646A] sm:block">Curbside delivery · {activeVariant.packages}</div>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:gap-5">
            <div className="hidden text-right md:block">
              <div className="flex items-center justify-end gap-2">
                <span className="text-lg font-semibold text-black tabular-nums">${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                <span className="rounded-[4px] bg-[#D32F2F] px-2 py-0.5 text-[11px] font-semibold text-white">Save ${discount} with code</span>
              </div>
              <div className="text-[11px] text-[#5F646A]">Before coupon · free shipping on eligible orders</div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Button variant="outline" size="md" onClick={() => handleAddToCart('cart')} className="shrink-0 bg-white">
                Add to cart
              </Button>
              <Button variant="primary" size="md" className="shrink-0" onClick={() => handleAddToCart('buy')}>
                Buy now
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog
        open={accModal !== null}
        onClose={() => setAccModal(null)}
        title={accModal?.name}
        confirmText="Close"
        showCancel={false}
        onConfirm={() => setAccModal(null)}
      >
        {accModal && (
          <div className="space-y-4">
            <img
              src={accModal.img}
              alt={accModal.name}
              className="mx-auto h-40 w-40 rounded-[6px] bg-[#F6F6F6] object-contain p-3"
            />
            <p className="text-sm text-[#5F646A]">{accModal.detail}</p>
            {accModal.alternatives && <p className="text-sm">{accModal.note}</p>}
            <div className="text-base font-semibold text-black">{formatMoney(accModal.price)}</div>
          </div>
        )}
      </Dialog>

      <Toast
        open={toast.open}
        onClose={closeToast}
        intent="success"
        title={toast.title}
        description={toast.desc}
      />
    </div>
  );
}

const DARK_COMPARE_ROWS: ReadonlyArray<{ label: string; pro: string; elite: string }> = [
  { label: 'Series', pro: 'P16 All-in-One Smith', elite: 'P16 All-in-One Smith' },
  { label: 'Positioning', pro: 'Plate-Loaded Power Rack & Smith', elite: 'Dual-Stack Commercial All-in-One' },
  { label: 'Target User', pro: 'Lifters who already own Olympic plates', elite: 'Home & studio athletes wanting quick pin-select sets' },
  { label: 'Loading System', pro: 'Olympic plates (2 in sleeves)', elite: 'Built-in dual 145 lb stacks + Olympic plates' },
  { label: 'Dual Weight Stacks', pro: '—', elite: '2 × 145 lb (290 lb total)' },
  { label: 'Max Resistance per Side', pro: '220 lb (plate-loaded)', elite: '365 lb (145 lb stack + 220 lb plates)' },
  { label: 'Smith Machine Path', pro: 'Vertical (0°) & 7° Quick-Tilt', elite: 'Vertical (0°) & 7° Quick-Tilt' },
  { label: 'Smith Bar & Lock Points', pro: '35 lb bar · 20 lock points', elite: '35 lb bar · 20 lock points' },
  { label: 'Max Smith Bar Load', pro: '400 lb (180 kg)', elite: '400 lb (180 kg)' },
  { label: 'Cable Crossover System', pro: '2:1 ratio · Machined aluminum pulleys', elite: '2:1 ratio · Machined aluminum pulleys' },
  { label: 'Pulley Height Positions', pro: '31 laser-etched stops', elite: '31 laser-etched stops' },
  { label: 'Frame & Uprights', pro: '3×3 in, 14-gauge steel · 1 in holes (2 in spacing)', elite: '3×3 in, 14-gauge steel · 1 in holes (2 in spacing)' },
  { label: 'Total Load Rating', pro: '2,000 lb total capacity', elite: '2,000 lb total capacity' },
  { label: 'Safety Arms Rating', pro: '500 lb ASTM drop-tested · 1,500 lb static', elite: '500 lb ASTM drop-tested · 1,500 lb static' },
  { label: 'Dimensions (W×D×H)', pro: '78.74 × 69.41 × 85.08 in', elite: '78.74 × 69.41 × 85.08 in' },
  { label: 'Footprint & Min. Ceiling', pro: '38 sq ft · 96 in (8 ft) ceiling', elite: '38 sq ft · 96 in (8 ft) ceiling' },
  { label: 'Included Free Gifts', pro: '2 × Weight Horns + Landmine Attachment ($129.98)', elite: '2 × Weight Horns + Landmine Attachment ($129.98)' },
  { label: 'Shipping Packages', pro: '7 boxes · Curbside delivery', elite: '11 boxes · Curbside delivery' },
  { label: 'Warranty', pro: 'Lifetime frame · 2-year parts', elite: 'Lifetime frame · 2-year parts' },
  { label: 'Price', pro: formatMoney(VARIANTS.pro.price), elite: formatMoney(VARIANTS.elite.price) },
];

const PlanTwoDetails = memo(function PlanTwoDetails({ onSelectVariant }: { onSelectVariant: (variant: VariantKey) => void }) {
  return (
    <>
      <section id="p2-overview" className="p16-bento-section scroll-mt-32">
        <div className="p16-bento-container">
          <div className="p16-bento-header">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0077A8]">Angled Smith machine</div>
            <h2 className="p16-bento-title">Two bar paths. One pull.</h2>
            <p className="p16-bento-subtitle">
              Switch to a 7° path for rows, incline presses and split squats, then return the bar to vertical.
            </p>
          </div>

          <div className="p16-bento-grid">
            {/* Card 1: 2-col Strong Metric Visual Card */}
            <article className="p16-bento-card p16-bento-card--span2">
              <img
                loading="lazy"
                decoding="async"
                src="https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=1200"
                alt="MERACH P16 2,000 lb commercial load capacity"
                className="p16-bento-bg"
              />
              <div aria-hidden="true" className="p16-bento-scrim" />
              <div className="p16-bento-content">
                <span className="p16-bento-kicker">Total load rating</span>
                <h3 className="p16-bento-card-title">Commercial-grade steel chassis</h3>
                <div className="p16-bento-metric-row">
                  <span className="p16-bento-metric-value">2,000</span>
                  <span className="p16-bento-metric-unit">LB MAX LOAD · 500 LB DROP-TESTED</span>
                </div>
              </div>
            </article>

            {/* Card 2: 1x1 Standard Visual Feature Card */}
            <article className="p16-bento-card">
              <img
                loading="lazy"
                decoding="async"
                src="https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=800"
                alt="2:1 cable crossover machined aluminum pulleys"
                className="p16-bento-bg"
              />
              <div aria-hidden="true" className="p16-bento-scrim" />
              <div className="p16-bento-content">
                <span className="p16-bento-kicker">2:1 cable crossover</span>
                <h3 className="p16-bento-card-title">Machined aluminum pulleys</h3>
                <p className="p16-bento-card-desc">
                  Dual independent cable stacks with sealed bearings for frictionless crossover pulls.
                </p>
              </div>
            </article>

            {/* Card 3: 1x2 Vertical Scene Card (bottom-aligned copy) */}
            <article className="p16-bento-card p16-bento-card--tall">
              <img
                loading="lazy"
                decoding="async"
                src="https://merachfit.com/cdn/shop/files/P16-explore-pc-3_3.png?width=1000"
                alt="Quick-Tilt 7 degree Smith rail in action"
                className="p16-bento-bg"
              />
              <div aria-hidden="true" className="p16-bento-scrim" />
              <div className="p16-bento-content p16-bento-content--bottom">
                <span className="p16-bento-kicker">One-pull Quick-Tilt</span>
                <h3 className="p16-bento-card-title">7° and vertical bar paths</h3>
                <p className="p16-bento-card-desc">
                  Switch between angled press geometry and true vertical squats mid-workout without tools.
                </p>
              </div>
            </article>

            {/* Card 4: 2-col Architecture / Bar-Path Diagram Card */}
            <article className="p16-bento-card p16-bento-card--diagram">
              <div className="p16-bento-diagram-copy">
                <span className="p16-bento-kicker">Dual-path geometry</span>
                <h3 className="p16-bento-card-title">Zero-tool rail switch</h3>
                <p className="p16-bento-card-desc">
                  Pull the spring-loaded lock pin to pivot the linear guide rails from 0° vertical to a 7° natural biomechanics angle.
                </p>
              </div>
              <div className="p16-bento-diagram-visual" aria-label="Dual-path 0 degree vertical and 7 degree Quick-Tilt diagram">
                <svg viewBox="0 0 360 176" className="h-auto w-full" fill="none" role="img" aria-label="Bar path geometry diagram">
                  {/* Subtle grid lines */}
                  <line x1="24" y1="152" x2="336" y2="152" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
                  <line x1="24" y1="30" x2="336" y2="30" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" strokeWidth="1" />

                  {/* Dashed baseline: 0 deg vertical rail */}
                  <line x1="128" y1="26" x2="128" y2="152" stroke="rgba(255,255,255,0.34)" strokeWidth="2" strokeDasharray="5 5" />
                  <circle cx="128" cy="26" r="4" fill="#FFFFFF" fillOpacity="0.6" />
                  <circle cx="128" cy="152" r="5" fill="#FFFFFF" fillOpacity="0.9" />

                  {/* Highlight path: 7 deg Quick-Tilt rail */}
                  <path d="M 128 152 L 178 26" stroke="#14C3FF" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="178" cy="26" r="5.5" fill="#14C3FF" />
                  <circle cx="153" cy="89" r="4.5" fill="#0D121A" stroke="#14C3FF" strokeWidth="2.5" />

                  {/* Angle arc */}
                  <path d="M 128 96 A 56 56 0 0 1 149 100" stroke="#14C3FF" strokeWidth="1.5" strokeDasharray="2 2" />
                  <text x="155" y="122" fill="#14C3FF" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">7° TILT</text>

                  {/* Callout nodes & labels */}
                  <text x="36" y="42" fill="rgba(255,255,255,0.72)" fontSize="10" fontWeight="600" letterSpacing="0.06em" fontFamily="Inter, sans-serif">0° VERTICAL</text>
                  <line x1="106" y1="38" x2="124" y2="38" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />

                  <line x1="184" y1="26" x2="220" y2="26" stroke="#14C3FF" strokeWidth="1.25" />
                  <text x="226" y="29" fill="#14C3FF" fontSize="10" fontWeight="700" letterSpacing="0.06em" fontFamily="Inter, sans-serif">QUICK-TILT PATH</text>

                  <line x1="159" y1="89" x2="220" y2="89" stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="3 3" />
                  <text x="226" y="92" fill="rgba(255,255,255,0.85)" fontSize="10" fontWeight="600" letterSpacing="0.06em" fontFamily="Inter, sans-serif">LINEAR BEARINGS</text>

                  <line x1="134" y1="152" x2="220" y2="152" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  <text x="226" y="155" fill="rgba(255,255,255,0.72)" fontSize="10" fontWeight="600" letterSpacing="0.06em" fontFamily="Inter, sans-serif">ONE-PULL LOCK PIN</text>
                </svg>
              </div>
            </article>

            {/* Card 5: 1x1 Centered Big Number Stat Card */}
            <article className="p16-bento-card p16-bento-card--stat">
              <div className="p16-bento-big-number">31</div>
              <h3 className="p16-bento-card-title mt-3">Height positions</h3>
              <p className="p16-bento-card-desc mt-1.5 text-center">
                1 in holes · 2 in spacing · Up to 365 lb per side
              </p>
            </article>

            {/* Card 6: 1x1 Flat Pill Badge Detail Card (bottom-aligned) */}
            <article className="p16-bento-card">
              <img
                loading="lazy"
                decoding="async"
                src="https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=800"
                alt="3 by 3 inch 14-gauge steel power rack uprights"
                className="p16-bento-bg"
              />
              <div aria-hidden="true" className="p16-bento-scrim" />
              <div className="p16-bento-content p16-bento-content--bottom">
                <span className="p16-bento-pill-badge">14-gauge steel</span>
                <h3 className="p16-bento-card-title mt-2.5">3×3 power rack uprights</h3>
              </div>
            </article>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#E5E5EA] bg-[#F6F6F6] px-6 py-4">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-[#0077A8]" />
              <div>
                <div className="text-sm font-semibold text-black">Full test report</div>
                <div className="text-xs text-[#5F646A]">500 lb drop test · 1,500 lb static safety-arm rating</div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                window.open(
                  'https://cdn.shopify.com/s/files/1/0507/1611/5119/files/MR-P16_ASTM.pdf?v=1793359052',
                  '_blank', 'noopener,noreferrer'
                )
              }
              className="bg-white"
            >
              View test report
            </Button>
          </div>
        </div>
      </section>

      <section id="p2-compare" className="scroll-mt-32 bg-[#F6F6F6] py-16">
        <div className="mx-auto max-w-[1360px] px-4 md:px-9">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">P16 PRO vs. ELITE</h2>
            <p className="mt-2 text-sm text-[#5F646A]">Identical commercial frame and cables — choose plate-loaded or dual built-in weight stacks.</p>
          </div>
          <ComparisonExplorer><Comparison compact /></ComparisonExplorer>
        </div>
      </section>

      <section id="p2-box" className="mx-auto max-w-[1360px] px-4 py-16 md:px-9">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black">In the box</h2>
            <p className="mt-1.5 text-sm text-[#5F646A]">Included attachments, safety hardware and storage accessories.</p>
          </div>
          <Tag intent="brand" variant="solid">
            Included with P16
          </Tag>
        </div>
        <BoxGrid />
      </section>

      <section id="p2-full-compare" aria-labelledby="p2-full-compare-heading" className="p16-dark-compare scroll-mt-32">
        <div aria-hidden="true" className="p16-dark-compare__glow" />
        <div className="p16-dark-compare__inner">
          <div className="p16-dark-compare__header">
            <h2 id="p2-full-compare-heading" className="p16-dark-compare__title">Ready to Lift?</h2>
            <p className="p16-dark-compare__subtitle">
              Two configurations, one commercial-grade chassis. Both include free curbside delivery, a lifetime frame
              warranty, and 2-year parts coverage. Pick the resistance system that matches your training.
            </p>
          </div>

          <div className="p16-dark-compare__table-wrap">
            <table className="p16-dark-compare__table">
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  <th scope="col">P16 PRO</th>
                  <th scope="col">P16 ELITE</th>
                </tr>
              </thead>
              <tbody>
                {DARK_COMPARE_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.pro}</td>
                    <td>{row.elite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p16-dark-compare__actions">
            <button
              type="button"
              onClick={() => onSelectVariant('pro')}
              className="p16-dark-compare__btn p16-dark-compare__btn--solid"
            >
              P16 PRO — Plate-Loaded · {formatMoney(VARIANTS.pro.price)}
            </button>
            <button
              type="button"
              onClick={() => onSelectVariant('elite')}
              className="p16-dark-compare__btn p16-dark-compare__btn--outline"
            >
              P16 ELITE — Dual 145 lb Stacks · {formatMoney(VARIANTS.elite.price)}
            </button>
          </div>
        </div>
      </section>

      <section id="p2-specs" className="bg-[#F6F6F6] py-16">
        <div className="mx-auto max-w-[1360px] px-4 md:px-9">
          <h2 className="mb-8 text-3xl font-semibold tracking-[-0.03em] text-black">Specs &amp; FAQ</h2>
          <SpecsAndFAQ compact />
        </div>
      </section>

      <section id="p2-reviews" className="mx-auto max-w-[1360px] px-4 py-16 md:px-9">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black">Customer reviews</h2>
            <div className="mt-2 flex items-center gap-2 text-sm text-[#5F646A]">
              <Rate value={REVIEW_SUMMARY.rating} allowHalf readOnly size="sm" ariaLabel={`${REVIEW_SUMMARY.rating} out of 5 stars`} />
              <span className="font-semibold text-black">{REVIEW_SUMMARY.rating.toFixed(1)} / 5</span>
              <span>based on {REVIEW_SUMMARY.count} P16 reviews</span>
            </div>
          </div>
        </div>
        <ReviewCards compact />
      </section>

    </>
  );
});
