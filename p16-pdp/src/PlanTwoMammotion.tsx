import { memo, useState } from 'react';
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

      <PlanTwoDetails />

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

const PlanTwoDetails = memo(function PlanTwoDetails() {
  return (
    <>
      <section id="p2-overview" className="mx-auto max-w-[1360px] px-4 py-16 md:px-9">
        <div className="mb-10 text-center">
          <div className="text-xs font-semibold tracking-[0.12em] text-[#0077A8]">Angled Smith machine</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-5xl">Two bar paths. One pull.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#5F646A]">
            Switch to a 7° path for rows, incline presses and split squats, then return the bar to vertical.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 md:row-span-2 min-h-[380px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/P16-explore-pc-3_3.png?width=1000"
              alt="Quick-Tilt 7 degree Smith rail"
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <span className="text-xs font-semibold tracking-wider text-[#14C3FF]">One-pull Quick-Tilt</span>
              <h3 className="mt-1 text-2xl font-semibold text-white">7° and vertical bar paths</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">Switch between angled and vertical travel mid-workout without tools.</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-5 min-h-[210px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=800"
              alt="2:1 cable crossover"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <h3 className="text-xl font-semibold text-white">2:1 cable crossover</h3>
              <p className="mt-1 text-xs text-white/85">Machined aluminum pulleys · 31 height positions</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[6px] bg-[#040507] p-6 text-white md:col-span-3 min-h-[210px]">
            <span className="text-xs font-semibold tracking-wider text-[#14C3FF]">Drop test</span>
            <div>
              <div className="text-4xl font-semibold tracking-tight text-white">2,000 lb</div>
              <p className="mt-1 text-xs text-white/80">Total load · 500 lb drop-tested safety arms</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                window.open(
                  'https://cdn.shopify.com/s/files/1/0507/1611/5119/files/MR-P16_ASTM.pdf?v=1793359052',
                  '_blank',
                  'noopener,noreferrer'
                )
              }
              className="bg-white"
            >
              View test report
            </Button>
          </div>

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 min-h-[210px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=800"
              alt="3 × 3 in uprights"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <h3 className="text-lg font-semibold text-white">3×3 power rack uprights</h3>
              <p className="mt-1 text-xs text-white/85">14-gauge steel with 1 in holes on 2 in centers</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 min-h-[210px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=800"
              alt="Weight stack and plate load"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <h3 className="text-lg font-semibold text-white">Up to 365 lb per side</h3>
              <p className="mt-1 text-xs text-white/85">Dual 145 lb weight stacks + 220 lb plate load (ELITE)</p>
            </div>
          </div>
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
