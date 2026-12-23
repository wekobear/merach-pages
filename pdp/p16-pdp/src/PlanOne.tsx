import { memo, Suspense, useCallback, useState } from 'react';
import {
  Check,
  Ticket,
  Dumbbell,
  FileText,
  Heart,
  Package,
  Play,
  Scan,
  Shield,
  SlidersHorizontal,
  Truck,
  Wrench,
} from 'lucide-react';
import {
  Breadcrumb,
  Button,
  Card,
  Collapse,
  Dialog,
  Image,
  Link,
  Price,
  Progress,
  Rate,
  Tabs,
  Tag,
  Toast,
} from '@/components/merach-ui';
import type {
  MerachCollapseItem,
  MerachTabItem,
} from '@/components/merach-ui';
import { BoxGrid, Comparison, GalleryThumbnails, PlanHeader, ReviewCards, SpecsAndFAQ } from './Sections';
import { ADDONS, ADDON_CATALOG, DETAIL_GALLERY, GALLERY, GIFTS, PRODUCT_GALLERY, VARIANTS } from './data.ts';
import type { AddonCategory, VariantKey } from './data.ts';
import { cartQuantity, formatMoney, openOfferForm, quote } from './pricing.ts';
import { GiftImage } from './GiftImage';
import { PRODUCT_TITLE, REVIEW_SUMMARY, REVIEWS } from './productData';
import { P16_VIDEO, P16_VIDEO_POSTER, RoomModel } from './ProductMedia';
import { usePurchaseFeedback, useStickyCTA, type PlanProps } from './purchase';

const DETAILS = [
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=800',
    title: '3×3 power rack uprights',
    desc: '9 sq in cross-section per post, 31 pulley heights, 1 in holes on 2 in centers — compatible with standard rack attachments.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=800',
    title: '2:1 cable crossover',
    desc: 'Machined aluminum pulleys with cable rated to 661 lb dynamic pull. Each side runs independently.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_1.jpg?width=800',
    title: 'Adjustable pulley trolley',
    desc: 'Releases, slides and locks one-handed — reset height between sets without putting the handle down.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=800',
    title: 'Weight stack + plate load',
    desc: 'ELITE: 145 lb stack per side plus 220 lb plate load — 365 lb on one side, none of it on your floor.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_6.jpg?width=800',
    title: '11-position leg holder',
    desc: 'Adjust the thigh pad to your leg length to stay seated during heavy lat pulldowns.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_3.jpg?width=800',
    title: 'Home gym storage',
    desc: 'Pegboard with 8 hooks, plate horns, and vertical Olympic bar holder. Nothing leans against a wall.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_4.jpg?width=800',
    title: 'Cable row footplate',
    desc: 'Brace your feet against the footplate for seated rows and pulldowns.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_5.jpg?width=800',
    title: 'Landmine & pull-up bar',
    desc: '360° landmine, multi-grip knurled pull-up bar, 85 in pulldown travel, and six-piece attachment set included.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_7.jpg?width=800',
    title: 'J-cups & dip bars',
    desc: 'Use the J-cups and safety arms for free-weight lifts or the integrated dip bars for bodyweight presses.',
  },
];

const FEATURE_TABS = [
  { key: 'tilt', label: 'Quick-Tilt in a single pull', metric: '1 pull', image: 'P16-explore-pc-3_3.png', description: 'Pull once to switch between vertical and 7° during a workout, without tools.' },
  { key: 'muscle', label: 'Targeted muscle engagement', metric: '7°', image: 'P16-explore-pc-3_4.png', description: 'Adjust the bar path for a quad-focused squat or a glute-focused split squat.' },
  { key: 'smooth', label: 'Smooth & natural movement', metric: '20 lock points', image: 'P16-explore-pc-3_1.png', description: 'The angled rail follows the bar’s horizontal travel in rows, incline presses and split squats. Lock points are spaced 3 inches apart.' },
  { key: 'free', label: 'Free-weight work inside the frame', metric: 'Free weight', image: 'P16-explore-pc-3_2.png', description: 'Lift the bar off the rail to use the uprights for free-weight squats, bench presses and overhead presses.' },
];

const OWNER_PHOTOS = REVIEWS.flatMap((review) => review.photo
  ? [{ thumb: review.photo, full: review.photo, alt: `P16 customer photo from ${review.author}` }]
  : []);
const STORE_REVIEWS = 'https://merachfit.com/products/all-in-one-angled-smith-machine-p16#looxReviews';
const HSA_DETAILS = 'https://merachfit.com/pages/flex-hsa-fsa';

export default function PlanOne({ planSwitcher }: PlanProps) {
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [coverage, setCoverage] = useState('frame');
  const [addonCat, setAddonCat] = useState<AddonCategory | null>(null);
  const [addedAddons, setAddedAddons] = useState<Record<string, boolean>>({});
  const [machineCount, setMachineCount] = useState<number>(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ full: string; alt: string } | null>(null);
  const { atcRef, showSticky } = useStickyCTA();
  const { toast, triggerToast, closeToast } = usePurchaseFeedback();
  const activeVariant = VARIANTS[variant];
  const cartCount = cartQuantity(machineCount, addedAddons);
  const selectedAddons = ADDON_CATALOG.filter((item) => addedAddons[item.id]);
  const order = quote(variant, selectedAddons);
  const toggleAddon = (id: string) => setAddedAddons((previous) => ({ ...previous, [id]: !previous[id] }));
  const handleAddToCart = () => {
    setMachineCount((count) => count + 1);
    triggerToast(`${activeVariant.name} added to cart`, `${formatMoney(order.price)} · ${activeVariant.packages} · Curbside delivery`);
  };

  const selectComparedVariant = useCallback((variant: VariantKey) => {
    setVariant(variant);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);


  const serviceCollapseItems: MerachCollapseItem[] = [
    {
      key: 'protection',
      title: 'Product warranty',
      extra: <span className="text-xs font-medium text-[#5F646A]">Coverage included</span>,
      content: (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'frame', label: 'Frame', term: 'Lifetime' },
              { id: 'cables', label: 'Pulleys & cables', term: '2 years' },
              { id: 'carriage', label: 'Smith carriage', term: '2 years' },
            ].map((p) => {
              const selected = coverage === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCoverage(p.id)}
                  aria-pressed={selected}
                  className={`rounded-[4px] border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#0077A8] bg-white text-[#0077A8]'
                      : 'border-[#D9D9D6] bg-[#F6F6F6] text-[#18181B] hover:border-[#0077A8]'
                  }`}
                >
                  <div className="text-xs font-semibold">{p.label}</div>
                  <div className="mt-0.5 text-xs text-[#5F646A]">
                    {p.term}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#5F646A]">
            {coverage === 'frame' ? 'Lifetime warranty on the frame.' : 'Two-year warranty on moving parts.'}{' '}
            <Link href="https://merachfit.com/pages/warranty" target="_blank" rel="noreferrer" variant="brand" className="text-xs">View coverage</Link>
          </p>
        </div>
      ),
    },
    {
      key: 'assembly',
      title: 'Professional assembly',
      extra: <span className="text-xs font-medium text-[#5F646A]">Optional service</span>,
      content: (
        <div className="flex items-center gap-2 text-sm text-[#5F646A]">
          <Wrench className="h-4 w-4 shrink-0 text-black" />
          <span>
            Assembly service for MERACH Smith machines ·{' '}
            <Link
              href="https://merachfit.com/pages/merach-smith-assembly"
              target="_blank"
              rel="noreferrer"
              variant="brand"
            >
              Learn more
            </Link>
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#18181B] pb-28">

      <div className="bg-[#040507] px-4 py-2.5 text-center text-[13px] text-white">
        <span>
          Christmas special · <strong className="font-semibold text-white">Save up to $200 on qualifying orders</strong>
        </span>
        <span className="mx-2.5 text-white/60">|</span>
        <span>
          Free shipping on eligible orders ·{' '}
          <a href="https://merachfit.com/policies/shipping-policy" target="_blank" rel="noreferrer" className="text-[#14C3FF] underline underline-offset-4 hover:opacity-80">Shipping details</a>
        </span>
      </div>

      <PlanHeader planSwitcher={planSwitcher} cartCount={cartCount}
        onCart={() => triggerToast('Cart summary', `${cartCount} item(s) currently in your cart.`)} />

      <main id="top" className="mx-auto max-w-[1360px] px-4 md:px-9">
        <div className="py-4">
          <Breadcrumb
            ariaLabel="Product navigation"
            items={[
              { label: 'Home', href: '#top' },
              { label: 'Strength', href: '#compare' },
              { label: 'MERACH P16' },
            ]}
          />
        </div>

        <section id="buy" className="grid grid-cols-1 items-start gap-8 pb-12 lg:grid-cols-12 lg:gap-12">

          <ProductGallery key={variant} variant={variant} />

          <div className="lg:col-span-5">

            <div className="border-b border-[#D9D9D6] pb-8">
              <div className="mb-2.5 text-xs font-semibold tracking-[0.08em] text-[#D32F2F]">New release</div>

              <h1 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-black sm:text-[40px]">{PRODUCT_TITLE}</h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#5F646A]">
                <Rate value={REVIEW_SUMMARY.rating} allowHalf readOnly size="sm" ariaLabel={`${REVIEW_SUMMARY.rating} out of 5 stars`} />
                <span className="font-semibold text-black">{REVIEW_SUMMARY.rating.toFixed(1)}</span>
                <span>
                  (<Link href="#reviews" variant="default" className="text-xs">{REVIEW_SUMMARY.count} reviews</Link>)
                </span>
                <span className="text-[#5F646A]">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#066A50]">
                  <Check className="h-3.5 w-3.5" />
                  ASTM lab tested
                </span>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Price price={activeVariant.price} symbol="$" size="xl" tone="default" />
                  <span className="rounded-[4px] bg-[#B93812]/10 px-2.5 py-1 text-xs font-semibold text-[#B93812]">Save ${order.discount} on your order</span>
                </div>
                <p className="mt-2 text-xs text-[#5F646A]">
                  4 interest-free payments of <strong className="font-medium text-black">{formatMoney(quote(variant, []).monthly)}</strong>
                  <span className="mx-1.5 text-[#5F646A]">|</span>
                  <Link href={HSA_DETAILS} target="_blank" rel="noreferrer" variant="brand" className="text-xs">HSA/FSA eligible</Link>
                </p>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#5F646A]">Adjustable Quick-Tilt™ switches the Smith bar between a vertical and a 7° path with one pull. Build a complete home gym in 38 square feet.</p>

              <div className="mt-6 grid grid-cols-2 gap-y-3 py-1 sm:grid-cols-4">
                {[
                  { val: '7° + 0°', label: 'Dual bar paths' },
                  { val: '2,000 lb', label: 'Load capacity' },
                  { val: '3×3 in', label: '14-ga uprights' },
                  { val: '38 sq ft', label: 'Footprint' },
                ].map((stat, idx) => (
                  <div
                    key={stat.val}
                    className={idx > 0 ? 'sm:border-l sm:border-[#D9D9D6] sm:pl-3' : 'pr-2'}
                  >
                    <div className="text-sm font-semibold tracking-tight text-black">{stat.val}</div>
                    <div className="mt-0.5 text-[11px] text-[#5F646A]">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-9">
              <div className="mb-3.5 flex items-baseline justify-between">
                <div className="text-xs font-semibold tracking-[0.08em] text-black">
                  <span className="mr-1.5 text-[#0077A8]">01</span>
                  Select model
                </div>
                <Link href="#compare" variant="brand" className="text-xs">Compare PRO vs ELITE</Link>
              </div>

              <div className="space-y-3">
                {(['pro', 'elite'] as VariantKey[]).map((key) => {
                  const cfg = VARIANTS[key];
                  const selected = variant === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setVariant(key)}
                      aria-label={`Select ${cfg.name}`}
                      aria-pressed={selected}
                      className={`merach-card-hover-shadow flex w-full cursor-pointer items-center gap-3.5 rounded-[6px] border p-4 text-left transition-all ${
                        selected
                          ? 'border-2 border-[#0077A8] bg-[#14C3FF]/[0.05]'
                          : 'border border-[#D9D9D6] bg-white hover:border-[#0077A8]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full transition-all ${
                          selected ? 'border-[5px] border-[#0077A8] bg-white' : 'border border-[#B1B3B3] bg-white'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-black">{cfg.name}</span>
                          {cfg.badge && (
                            <span className="rounded-[4px] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0077A8]">{cfg.badge}</span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-[#5F646A]">{cfg.shortSpec} · {cfg.subSpec}</div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-sm font-semibold text-black tabular-nums">
                          ${cfg.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#5F646A]">4 × {formatMoney(quote(key, []).monthly)}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#5F646A]">
                <strong className="font-medium text-black">{activeVariant.name}:</strong> {activeVariant.summary}
              </p>
            </div>

            <div className="pt-9">
              <div className="mb-3.5 flex items-baseline justify-between">
                <span className="text-xs font-semibold tracking-[0.08em] text-black">
                  <span className="mr-1.5 text-[#0077A8]">02</span>
                  Free gifts
                </span>
                <span className="text-xs text-[#5F646A]">$129.98 value · Both included</span>
              </div>

              <div className="space-y-3">
                {GIFTS.map((gift) => (
                  <div key={gift.id} className="merach-card-hover-shadow flex w-full items-center gap-3.5 rounded-[6px] border-2 border-[#0077A8] bg-[#14C3FF]/[0.05] p-4 text-left">
                    <Check aria-hidden className="h-4 w-4 shrink-0 text-[#0077A8]" />
                    <GiftImage gift={gift} className="h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6]" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-black">{gift.name}</div>
                      <div className="mt-0.5 text-xs text-[#5F646A]">{gift.desc}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-[#5F646A] line-through">{gift.value}</div>
                      <div className="text-xs font-semibold text-[#066A50]">Free</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-9">

              <div className="rounded-[6px] border border-[#D9D9D6] bg-white px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-[0.04em] text-[#B93812]">Save ${order.discount}</div>
                    <div className="mt-0.5 text-[11px] text-[#5F646A]">${order.threshold.toLocaleString('en-US')}+ qualifying order · Email offer</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <code className="rounded-[4px] bg-[#F6F6F6] px-2.5 py-1.5 text-xs font-semibold tracking-wider text-black">
                      Up to $200 off
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Ticket className="h-3.5 w-3.5" />}
                      onClick={() => openOfferForm(variant)}
                    >
                      Get code
                    </Button>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Progress percent={Math.min(100, order.price / 3500 * 100)} strokeHeight={4} ariaLabel={`Order subtotal ${formatMoney(order.price)} toward the $3,500 offer tier`} />
                </div>
              </div>

              <div ref={atcRef} className="mt-5 space-y-3">
                <Button variant="primary" size="lg" block onClick={handleAddToCart} className="h-[52px] text-[15px]">Add to cart — {formatMoney(order.price)}</Button>
                <Button
                  variant="outline"
                  size="lg"
                  block
                  onClick={() => triggerToast('Express checkout', `Proceeding directly with ${activeVariant.name}.`)}
                  className="bg-white"
                >
                  Buy it now
                </Button>
                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  {['Pay now', 'Pay over time', 'HSA/FSA'].map((pay) => (
                    <Button
                      key={pay}
                      variant="ghost"
                      size="sm"
                      block
                      onClick={() => {
                        if (pay === 'HSA/FSA') window.open(HSA_DETAILS, '_blank', 'noopener,noreferrer');
                        else triggerToast(pay, pay === 'Pay now' ? formatMoney(order.price) : `Four interest-free payments of ${formatMoney(order.monthly)}.`);
                      }}
                      className="border border-[#D9D9D6] bg-white text-xs text-[#5F646A] hover:text-black"
                    >
                      {pay}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#5F646A]">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-black" />
                <span>
                  Curbside delivery · <strong className="font-medium text-black">{activeVariant.packages}</strong>{' '}
                  · Free standard shipping on eligible orders in the contiguous U.S.
                </span>
              </div>
            </div>

            <div className="mt-10 border-t border-[#D9D9D6] pt-8">

              <div className="grid grid-cols-2 gap-4 pb-8 sm:grid-cols-4">
                {[
                  { title: 'Free shipping', sub: 'Eligible U.S. orders', icon: <Truck className="h-4 w-4" /> },
                  { title: '30-day returns', sub: 'Money-back guarantee', icon: <Check className="h-4 w-4" /> },
                  { title: 'Lifetime frame', sub: '+ 2-yr parts', icon: <Shield className="h-4 w-4" /> },
                  { title: 'Pay over time', sub: '4 payments', icon: <Shield className="h-4 w-4" /> },
                ].map((t) => (
                  <div key={t.title} className="text-center">
                    <div className="mx-auto mb-1.5 inline-flex text-[#5F646A]">{t.icon}</div>
                    <div className="text-xs font-medium text-black">{t.title}</div>
                    <div className="text-[11px] text-[#5F646A]">{t.sub}</div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#D9D9D6] pt-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.08em] text-[#5F646A]">Build your home gym</span>
                  <span className="text-xs text-[#5F646A]">Optional add-ons</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(
                    [
                      { key: 'weights', label: ADDONS.weights.title, icon: <Dumbbell className="h-4 w-4" /> },
                      { key: 'bench', label: ADDONS.bench.title, icon: <SlidersHorizontal className="h-4 w-4" /> },
                      { key: 'acc', label: ADDONS.acc.title, icon: <Package className="h-4 w-4" /> },
                      { key: 'cardio', label: ADDONS.cardio.title, icon: <Heart className="h-4 w-4" /> },
                    ] as const
                  ).map((cat) => (
                    <Card
                      key={cat.key}
                      surface="white"
                      hoverable
                      padded={false}
                      onClick={() => setAddonCat(cat.key)}
                      ariaLabel={`Add ${cat.label}`}
                      className="flex cursor-pointer flex-col items-center gap-1.5 border-[#D9D9D6] px-2 py-3.5 text-center"
                    >
                      <span className="text-[#18181B]">{cat.icon}</span>
                      <span className="text-[11px] font-medium tracking-wider text-[#18181B]">{cat.label}</span>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <Collapse items={serviceCollapseItems} accordion />
              </div>
            </div>
          </div>
        </section>

        <PlanOneDetails selectVariant={selectComparedVariant} setLightboxPhoto={setLightboxPhoto} />

        <section className="pb-10">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16 lg:grid-cols-12">
            <figure className="lg:col-span-6">
              <img loading="lazy" decoding="async"
                src={GALLERY[variant === 'pro' ? 0 : 1].src}
                alt={activeVariant.name}
                className="w-full rounded-[6px] border border-white/15"
              />
              <figcaption className="mt-3 text-center text-xs text-[#D4D4D8]">
                78.74 × 69.41 × 85.08 in (W × D × H) · Recommended ceiling height: 96 in
              </figcaption>
            </figure>
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold tracking-[0.14em] text-[#14C3FF]">Ready to lift</div>
              <h2 className="mt-2 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
                Your whole gym.
                <br />
                38 square feet.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
                {activeVariant.name}{' '}
                <strong className="font-semibold text-white">{formatMoney(order.price)}</strong>{' '}
                · Save ${order.discount} on your qualifying order · {activeVariant.packages}
              </p>
              <div className="mt-7">
                <Button variant="white" size="lg" onClick={handleAddToCart}>Add to cart</Button>
              </div>
              <div className="mt-4 text-xs text-[#D4D4D8]">Free shipping on eligible orders · 30-day returns · Lifetime frame warranty · 4 interest-free payments</div>
            </div>
          </div>
        </section>
      </main>

      {showSticky && <div data-sticky-bar="plan1" className="fixed bottom-5 left-1/2 z-40 w-[min(760px,calc(100vw-24px))] -translate-x-1/2">
        <Card
          surface="white"
          shadow="always"
          padded={false}
          className="border-[#D9D9D6] bg-white px-5 py-3.5"
        >
          <div className="flex items-center gap-4">
            <img loading="lazy" decoding="async"
              src={GALLERY[variant === 'pro' ? 0 : 1].thumb}
              alt="MERACH P16"
              className="hidden h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1 sm:block"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-black">
                {activeVariant.name} · {formatMoney(order.price)}
              </div>
              <div className="truncate text-xs text-[#5F646A]">Save ${order.discount} with offer · {activeVariant.packages} · Curbside delivery</div>
            </div>
            <Button variant="primary" size="md" onClick={handleAddToCart} className="shrink-0">Add to cart</Button>
          </div>
        </Card>
      </div>}

      <Dialog
        open={addonCat !== null}
        onClose={() => setAddonCat(null)}
        title={addonCat ? ADDONS[addonCat].title : ''}
        description="Choose accessories for your home gym."
        confirmText="Done"
        showCancel={false}
        onConfirm={() => setAddonCat(null)}
      >
        {addonCat && (
          <div className="divide-y divide-[#D9D9D6]">
            {ADDONS[addonCat].items.map((item) => {
              const isAdded = Boolean(addedAddons[item.id]);
              return (
                <div key={item.id} className="flex items-center gap-3.5 py-3.5">
                  <img loading="lazy" decoding="async"
                    src={item.img}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-black">{item.name}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Price price={item.price} originalPrice={item.originalPrice} symbol="$" size="sm" />
                      {item.note && (
                        <Tag intent="brand" size="sm">
                          {item.note}
                        </Tag>
                      )}
                    </div>
                  </div>
                  <Button
                    variant={isAdded ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => {
                      toggleAddon(item.id);
                      if (!isAdded) {
                        triggerToast('Add-on added', item.name);
                      }
                    }}
                  >
                    {isAdded ? 'Added' : 'Add'}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Dialog>

      <Dialog
        open={lightboxPhoto !== null}
        onClose={() => setLightboxPhoto(null)}
        title="Customer photo"
        confirmText="Close"
        showCancel={false}
        onConfirm={() => setLightboxPhoto(null)}
      >
        {lightboxPhoto && (
          <img
            src={lightboxPhoto.full}
            alt={lightboxPhoto.alt}
            className="max-h-[65vh] w-full rounded-[6px] object-contain"
          />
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

const PlanOneDetails = memo(function PlanOneDetails({ selectVariant, setLightboxPhoto }: {
  selectVariant: (variant: VariantKey) => void;
  setLightboxPhoto: (photo: { full: string; alt: string }) => void;
}) {
  const [featureTab, setFeatureTab] = useState<string>('tilt');
  const activeFeature = FEATURE_TABS.find((feature) => feature.key === featureTab) ?? FEATURE_TABS[0];
  return (
    <>
      <section className="py-6">
        <div className="overflow-hidden rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16">
          <div className="text-xs font-semibold tracking-[0.14em] text-[#14C3FF]">Inside the angled Smith machine</div>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">Two bar paths. One pull.</h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#D4D4D8]">
            The 7° rail follows the natural horizontal travel of rows, incline presses and split squats — switch
            between vertical and angled in seconds, without tools.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {FEATURE_TABS.map((ft) => {
              const active = featureTab === ft.key;
              return (
                <button
                  key={ft.key}
                  type="button"
                  onClick={() => setFeatureTab(ft.key)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-[4px] border px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#0077A8] bg-[#0077A8] text-white font-semibold'
                      : 'border-white/20 bg-white/5 text-white/85 hover:border-white/50'
                  }`}
                >
                  {ft.label}
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <img loading="lazy" decoding="async"
                src={`https://merachfit.com/cdn/shop/files/${activeFeature.image}?width=1000`}
                alt={activeFeature.label}
                className="w-full rounded-[6px] border border-white/10"
              />
            </div>
            <div className="lg:col-span-5">
              <div className="text-5xl font-semibold tracking-tight text-white">{activeFeature.metric}</div>
              <h3 className="mt-3 text-xl font-semibold text-white">{activeFeature.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                {activeFeature.description}
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            {[
              { num: '2,000', unit: 'lb', desc: 'total frame load capacity' },
              { num: '500', unit: 'lb', desc: 'drop-tested safety arms' },
              { num: '365', unit: 'lb', desc: 'max resistance per side (ELITE)' },
              { num: '38', unit: 'sq ft', desc: 'complete home gym footprint' },
            ].map((s) => (
              <div key={s.desc}>
                <div className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {s.num}
                  <span className="ml-1 text-base font-normal text-[#D4D4D8]">{s.unit}</span>
                </div>
                <div className="mt-1 text-xs text-[#D4D4D8]">{s.desc}</div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {[
              {
                metric: '500 lb drop test',
                video: 'https://merachfit.com/cdn/shop/videos/c/vp/75487e90dbb84c7bb32be8d76650b8b3/75487e90dbb84c7bb32be8d76650b8b3.HD-1080p-7.2Mbps-99314945.mp4?v=0',
                title: 'Drop-tested safety arms',
                desc: 'Tested under a 500 lb drop load, with a 1,500 lb static load rating. Reinforced protection when pushing your limits.',
              },
              {
                metric: '2,000 lb capacity',
                video: 'https://merachfit.com/cdn/shop/videos/c/vp/17616aaaa010481185e52397fcacc02f/17616aaaa010481185e52397fcacc02f.HD-1080p-7.2Mbps-99314944.mp4?v=0',
                title: '3×3" commercial steel frame',
                desc: 'Built with heavy-duty 14-gauge 3×3" uprights, engineered to stay rock-solid through demanding compound lifts.',
              },
            ].map((tc) => (
              <div
                key={tc.title}
                className="rounded-[6px] border border-white/15 bg-[#111111] p-6"
              >
                <button
                  type="button"
                  aria-label={`Play ${tc.title} test video`}
                  onClick={() => window.open(tc.video, '_blank', 'noopener,noreferrer')}
                  className="mb-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/5 text-white transition-colors hover:bg-white hover:text-black"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </button>
                <div className="text-2xl font-semibold text-white">{tc.metric}</div>
                <h3 className="mt-1 text-base font-semibold text-white">{tc.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">{tc.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[6px] border border-white/15 bg-[#111111] px-6 py-5">
            <FileText className="h-5 w-5 shrink-0 text-[#14C3FF]" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-white">ASTM lab test report</div>
              <div className="mt-0.5 text-xs text-[#D4D4D8]">Review the P16’s laboratory test results.</div>
            </div>
            <Button
              variant="white"
              size="sm"
              onClick={() =>
                window.open(
                  'https://cdn.shopify.com/s/files/1/0507/1611/5119/files/MR-P16_ASTM.pdf?v=1793359052',
                  '_blank', 'noopener,noreferrer'
                )
              }
            >
              View test report
            </Button>
          </div>
        </div>
      </section>

      <section id="compare" className="py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold tracking-[0.12em] text-[#0077A8]">Which P16 is yours?</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">P16 PRO vs. ELITE</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F646A]">
            Same commercial 3×3" frame, angled Smith rail, and 2:1 crossover. Choose plate-loaded flexibility or dual
            built-in weight stacks.
          </p>
        </div>

        <Comparison>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#D9D9D6] bg-[#F9F8F5] px-6 py-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => selectVariant('pro')}
            >
              Choose PRO
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => selectVariant('elite')}
            >
              Choose ELITE
            </Button>
          </div>
        </Comparison>
        <p className="mt-3 text-center text-xs text-[#5F646A]">PRO ships in 7 packages. ELITE ships in 11 packages.</p>
      </section>

      <section className="py-4">
        <div className="rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16">
          <div className="text-xs font-semibold tracking-[0.14em] text-[#14C3FF]">Engineering details</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">A closer look at the P16</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D4D4D8]">
            Precision-machined pulleys, 3×3" uprights with 1" holes, and integrated storage engineered for daily
            heavy training.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DETAILS.map((d) => (
              <div
                key={d.title}
                className="overflow-hidden rounded-[6px] border border-white/15 bg-[#111111]"
              >
                <img loading="lazy" decoding="async" src={d.img} alt={d.title} className="aspect-[4/3] w-full object-cover" />
                <div className="p-5">
                  <h3 className="text-base font-semibold text-white">{d.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8]">{d.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="box" className="py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold tracking-[0.12em] text-[#0077A8]">What you get</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">What’s in the box</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F646A]">
            Includes cable attachments, safety arms, J-hooks, a landmine and rack storage. ELITE also includes two 145 lb weight stacks.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card surface="white" shadow="none" className="border-[#D9D9D6] text-center">
            <div className="text-xl font-semibold text-black">2 cable handles</div>
            <div className="mt-1 text-xs text-[#5F646A]">for independent cable work</div>
          </Card>
          <Card surface="white" shadow="none" className="border-[#D9D9D6] text-center">
            <div className="text-xl font-semibold text-black">6 barbell collars</div>
            <div className="mt-1 text-xs text-[#5F646A]">included with the rack</div>
          </Card>
          <Card
            surface="white"
            shadow="none"
            className="border-[#14C3FF] bg-[#14C3FF]/10 text-center"
          >
            <div className="text-xl font-semibold text-black">8 accessory hooks</div>
            <div className="mt-1 text-xs text-[#18181B]">for pegboard storage</div>
          </Card>
        </div>

        <BoxGrid />
      </section>

      <section id="reviews" className="border-t border-[#D9D9D6] py-16">
        <div className="text-xs font-semibold tracking-[0.12em] text-[#0077A8]">Reviews</div>
        <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">P16 customer reviews</h2>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card surface="white" shadow="none" className="border-[#D9D9D6] lg:col-span-4">
            <Rate value={REVIEW_SUMMARY.rating} allowHalf readOnly size="md" ariaLabel={`${REVIEW_SUMMARY.rating} out of 5 stars`} />
            <div className="mt-3 text-4xl font-semibold tracking-tight text-black">
              {REVIEW_SUMMARY.rating.toFixed(1)} <span className="text-lg font-normal text-[#5F646A]">/ 5</span>
            </div>
            <p className="mt-2 text-sm text-[#5F646A]">
              <strong className="font-semibold text-black">{REVIEW_SUMMARY.count} product reviews</strong> for the P16.
            </p>
            <div className="mt-5 border-t border-[#D9D9D6] pt-4">
              <Link href={STORE_REVIEWS} target="_blank" rel="noreferrer" variant="brand">Read all reviews</Link>
            </div>
          </Card>

          <Card surface="white" shadow="none" className="border-[#D9D9D6] lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-black">Photos from P16 customers</span>
                <span className="text-xs text-[#5F646A]">({OWNER_PHOTOS.length})</span>
              </div>
              <Link href={STORE_REVIEWS} target="_blank" rel="noreferrer" variant="brand" className="text-xs">See all photos</Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {OWNER_PHOTOS.map((photo) => (
                <button
                  key={photo.thumb}
                  type="button"
                  onClick={() => setLightboxPhoto({ full: photo.full, alt: photo.alt })}
                  aria-label={photo.alt}
                  className="aspect-square cursor-pointer overflow-hidden rounded-[4px] border border-[#D9D9D6] bg-[#F6F6F6]"
                >
                  <img loading="lazy" decoding="async"
                    src={photo.thumb}
                    alt={photo.alt}
                    className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </Card>
        </div>

        <ReviewCards />
      </section>

      <section id="specs" className="border-t border-[#D9D9D6] py-16">
        <div className="text-xs font-semibold tracking-[0.12em] text-[#0077A8]">Know before you lift</div>
        <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">Specs &amp; answers</h2>

        <SpecsAndFAQ />
      </section>

    </>
  );
});

const ProductGallery = memo(function ProductGallery({ variant }: { variant: VariantKey }) {
  const [productIndex, setProductIndex] = useState(variant === 'pro' ? 0 : 1);
  const [detailIndex, setDetailIndex] = useState(0);
  const [mediaTab, setMediaTab] = useState<string>('product');
  const productView = mediaTab === 'product';
  const photoView = productView || mediaTab === 'details';
  const gallery = productView ? PRODUCT_GALLERY : DETAIL_GALLERY;
  const imgIndex = productView ? productIndex : detailIndex;
  const setImgIndex = productView ? setProductIndex : setDetailIndex;
  const thumbStart = Math.floor(imgIndex / 4) * 4;
  const mediaTabs: MerachTabItem[] = [
    { key: 'product', label: 'Product' },
    { key: 'details', label: 'Details' },
    { key: 'video', label: 'Video' },
    { key: 'ar', label: '3D / AR' },
  ];
  return (
    <div className="lg:sticky lg:top-20 lg:col-span-7">
      <div className="mb-3">
        <Tabs
          variant="pill"
          ariaLabel="Product media views"
          items={mediaTabs}
          value={mediaTab}
          onChange={setMediaTab}
        />
      </div>

      <Card surface="white" shadow="none" padded={false} className="relative overflow-hidden border-[#D9D9D6]">
        <div className="relative flex aspect-square items-center justify-center bg-white p-4 sm:p-6">
          {photoView && <Image key={gallery[imgIndex].src}
            src={gallery[imgIndex].src}
            alt={gallery[imgIndex].alt}
            fit="contain"
            radius="none"
            previewable
            className="h-full w-full"
          />}
          {mediaTab === 'video' && <video className="h-full w-full object-contain" controls playsInline preload="metadata" poster={P16_VIDEO_POSTER} src={P16_VIDEO} aria-label="P16 product video" />}
          {mediaTab === 'ar' && <Suspense fallback={<span role="status">Loading 3D preview…</span>}><RoomModel /></Suspense>}
          {productView && <div className="pointer-events-none absolute top-4 left-4">
            <Tag variant="soft" intent="default" icon={<Shield className="h-3.5 w-3.5" />}>
              ASTM lab tested
            </Tag>
          </div>}
          {photoView && <div className="absolute right-4 bottom-4">
            <Button
              variant="outline"
              size="sm"
              icon={<Scan className="h-3.5 w-3.5" />}
              onClick={() => setMediaTab('ar')}
              className="bg-white/95"
            >
              View 3D model
            </Button>
          </div>}
        </div>
      </Card>

      {photoView && <div className="mt-3 flex flex-wrap gap-2.5">
        <GalleryThumbnails gallery={gallery.slice(thumbStart, thumbStart + 4)} active={imgIndex - thumbStart} onSelect={(index) => setImgIndex(thumbStart + index)} />
        <button
          type="button"
          onClick={() => setImgIndex((prev) => (prev + 1) % gallery.length)}
          className="flex h-16 w-20 cursor-pointer items-center justify-center rounded-[6px] border border-[#D9D9D6] bg-white text-xs font-semibold text-[#5F646A] hover:border-black hover:text-black"
        >
          Next photo
        </button>
      </div>}

      <div className="mt-4 border-b border-[#D9D9D6] pb-4">
        <h3 className="text-base font-semibold tracking-tight text-black">{PRODUCT_TITLE}</h3>
        <p className="mt-1 text-sm text-[#5F646A]">{mediaTab === 'ar' ? 'Approximate 3D preview. Refer to the product dimensions to check fit.' : 'Vertical and 7° Smith bar paths in a 38 sq ft footprint.'}</p>
      </div>
    </div>
  );
});
