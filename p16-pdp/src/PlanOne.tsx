import { memo, useCallback, useState } from 'react';
import {
  Check,
  Copy,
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
import { ADDONS, GALLERY, GIFTS, VARIANTS } from './data.ts';
import type { AddonCategory, GiftId, VariantKey } from './data.ts';
import { cartQuantity, formatMoney, quote } from './pricing.ts';
import { usePurchaseFeedback, useStickyCTA, type PlanProps } from './purchase';

const DETAILS = [
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=800',
    title: '3×3 Power Rack Uprights',
    desc: '9 sq in cross-section per post, 31 pulley heights, 1 in holes on 2 in centers — compatible with standard rack attachments.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=800',
    title: '2:1 Cable Crossover',
    desc: 'Machined aluminum pulleys with cable rated to 661 lb dynamic pull. Left and right stacks run independently.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_1.jpg?width=800',
    title: 'Adjustable Pulley Trolley',
    desc: 'Releases, slides and locks one-handed — reset height between sets without putting the handle down.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=800',
    title: 'Weight Stack + Plate Load',
    desc: 'ELITE: 145 lb stack per side plus 220 lb plate load — 365 lb on one side, none of it on your floor.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_3.jpg?width=800',
    title: 'Home Gym Storage',
    desc: 'Pegboard with 8 hooks, plate horns, and vertical Olympic bar holder. Nothing leans against a wall.',
  },
  {
    img: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_5.jpg?width=800',
    title: 'Landmine & Pull-Up Bar',
    desc: '360° landmine, multi-grip knurled pull-up bar, 85 in pulldown travel, and six-piece attachment set included.',
  },
];

const OWNER_PHOTOS = [
  {
    thumb: 'https://merachfit.com/cdn/shop/files/P16-explore-pc-3_3.png?width=400',
    full: 'https://merachfit.com/cdn/shop/files/P16-explore-pc-3_3.png?width=1200',
    alt: 'P16 owner photo: lat pulldown in home gym',
  },
  {
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=400',
    full: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=1200',
    alt: 'P16 owner photo: dual cable training',
  },
  {
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_1.jpg?width=400',
    full: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_1.jpg?width=1200',
    alt: 'P16 owner photo: Quick-Tilt trolley adjustment',
  },
  {
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_6.jpg?width=400',
    full: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_6.jpg?width=1200',
    alt: 'P16 owner photo: leg holder in use',
  },
  {
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_4.jpg?width=400',
    full: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_4.jpg?width=1200',
    alt: 'P16 owner photo: row footplate on rubber tiles',
  },
  {
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=400',
    full: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=1200',
    alt: 'P16 owner photo: weight stack and plate pegs',
  },
];

const PLAN_ONE_GALLERY = GALLERY.slice(0, 4);

export default function PlanOne({ planSwitcher }: PlanProps) {
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [giftId, setGiftId] = useState<GiftId>('plates');
  const [protection, setProtection] = useState<string>('2yr');
  const [addonCat, setAddonCat] = useState<AddonCategory | null>(null);
  const [addedAddons, setAddedAddons] = useState<Record<string, boolean>>({});
  const [machineCount, setMachineCount] = useState<number>(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ full: string; alt: string } | null>(null);
  const { atcRef, showSticky } = useStickyCTA();
  const { copied, toast, triggerToast, handleCopyCode, closeToast } = usePurchaseFeedback();
  const activeVariant = VARIANTS[variant];
  const cartCount = cartQuantity(machineCount, addedAddons);
  const { gift } = quote(variant, giftId, []);
  const handleAddToCart = () => {
    setMachineCount((count) => count + 1);
    triggerToast(`${activeVariant.name} added to cart`, `Includes ${gift.name} · Free curbside delivery`);
  };

  const selectComparedVariant = useCallback((variant: VariantKey) => {
    setVariant(variant);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);


  const serviceCollapseItems: MerachCollapseItem[] = [
    {
      key: 'protection',
      title: 'Product Protection — AIG',
      extra: <span className="text-xs font-medium text-[#5F646A]">From $189</span>,
      content: (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: '1yr', label: '1 Year', price: '$189' },
              { id: '2yr', label: '2 Years', price: '$279' },
              { id: '3yr', label: '3 Years', price: '$349', was: '$418.80' },
            ].map((p) => {
              const selected = protection === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProtection(p.id)}
                  className={`rounded-[4px] border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#0077A8] bg-white text-[#0077A8]'
                      : 'border-[#D9D9D6] bg-[#F6F6F6] text-[#18181B] hover:border-[#0077A8]'
                  }`}
                >
                  <div className="text-xs font-semibold">{p.label}</div>
                  <div className="mt-0.5 text-xs text-[#5F646A]">
                    {p.price}{' '}
                    {p.was && <s className="text-[11px] text-[#5F646A] opacity-75">{p.was}</s>}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#5F646A]">
            Accidental damage &amp; malfunctions after manufacturer warranty ·{' '}
            <Link href="#specs" variant="brand" className="text-xs">View coverage</Link>
          </p>
        </div>
      ),
    },
    {
      key: 'assembly',
      title: 'Professional Assembly',
      extra: <span className="text-xs font-medium text-[#5F646A]">White-glove</span>,
      content: (
        <div className="flex items-center gap-2 text-sm text-[#5F646A]">
          <Wrench className="h-4 w-4 shrink-0 text-black" />
          <span>
            Two certified technicians, ~3 hrs, bookable at checkout ·{' '}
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
          P16 Early Bird: <strong className="font-semibold text-white">$150 off with code below</strong> + Free Gift
          (worth up to $249.99)
        </span>
        <span className="mx-2.5 text-white/60">|</span>
        <span>
          3-Month Price Guarantee —{' '}
          <a href="#specs" className="text-[#14C3FF] underline underline-offset-4 hover:opacity-80">See terms</a>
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

          <ProductGallery triggerToast={triggerToast} />

          <div className="lg:col-span-5">

            <div className="border-b border-[#D9D9D6] pb-8">
              <div className="mb-2.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#D32F2F]">NEW RELEASE</div>

              <h1 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-black sm:text-[40px]">MERACH P16 Angled Smith Machine</h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#5F646A]">
                <Rate value={4.9} allowHalf readOnly size="sm" ariaLabel="4.9 out of 5 stars" />
                <span className="font-semibold text-black">4.9</span>
                <span>
                  (<Link href="#reviews" variant="default" className="text-xs">1.2k+ reviews</Link>)
                </span>
                <span className="text-[#5F646A]">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#066A50]">
                  <Check className="h-3.5 w-3.5" />
                  ASTM Lab Tested
                </span>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Price price={activeVariant.price} symbol="$" size="xl" tone="default" />
                  <span className="rounded-[4px] bg-[#B93812]/10 px-2.5 py-1 text-xs font-semibold text-[#B93812]">Save $150 with code</span>
                </div>
                <p className="mt-2 text-xs text-[#5F646A]">
                  or 4 × <strong className="font-medium text-black">{formatMoney(quote(variant, giftId, []).monthly)}</strong>/mo interest-free
                  <span className="mx-1.5 text-[#5F646A]">|</span>
                  <Link href="#specs" variant="brand" className="text-xs">HSA/FSA eligible</Link>
                </p>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#5F646A]">Free-weight feel. Machine backup. A complete 3×3 commercial home gym in 38 square feet.</p>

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
                <div className="text-xs font-semibold tracking-[0.08em] uppercase text-black">
                  <span className="mr-1.5 text-[#0077A8]">01</span>
                  SELECT MODEL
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
                          {key === 'elite' ? '*' : ''}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#5F646A]">{formatMoney(quote(key, giftId, []).monthly)}/mo</div>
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
                <span className="text-xs font-semibold tracking-[0.08em] uppercase text-black">
                  <span className="mr-1.5 text-[#0077A8]">02</span>
                  FREE EARLY-BIRD GIFT
                </span>
                <span className="text-xs text-[#5F646A]">Choose 1 · Included free</span>
              </div>

              <div className="space-y-3">
                {GIFTS.map((g) => {
                  const active = giftId === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGiftId(g.id)}
                      className={`merach-card-hover-shadow flex w-full cursor-pointer items-center gap-3.5 rounded-[6px] border p-4 text-left transition-all ${
                        active
                          ? 'border-2 border-[#0077A8] bg-[#14C3FF]/[0.05]'
                          : 'border border-[#D9D9D6] bg-white hover:border-[#0077A8]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full ${
                          active ? 'border-[5px] border-[#0077A8] bg-white' : 'border border-[#B1B3B3] bg-white'
                        }`}
                      />
                      <img loading="lazy" decoding="async"
                        src={g.img}
                        alt={g.name}
                        className="h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-black">{g.name}</div>
                        <div className="mt-0.5 text-xs text-[#5F646A]">{g.sub}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-[#5F646A] line-through">{g.value}</div>
                        <div className="text-xs font-semibold text-[#066A50]">FREE</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-9">

              <div className="rounded-[6px] border border-[#D9D9D6] bg-white px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-[0.04em] uppercase text-[#B93812]">Extra $150 Off Code</div>
                    <div className="mt-0.5 text-[11px] text-[#5F646A]">187/300 early-bird spots claimed</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <code className="rounded-[4px] bg-[#F6F6F6] px-2.5 py-1.5 text-xs font-semibold tracking-wider text-black">
                      P16-150OFF
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      onClick={handleCopyCode}
                    >
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Progress percent={62} strokeHeight={4} ariaLabel="187 of 300 early-bird spots claimed" />
                </div>
              </div>

              <div ref={atcRef} className="mt-5 space-y-3">
                <Button variant="primary" size="lg" block onClick={handleAddToCart} className="h-[52px] text-[15px]">Add to cart — ${activeVariant.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Button>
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
                  {['Shop Pay', 'Klarna', 'HSA / FSA'].map((pay) => (
                    <Button
                      key={pay}
                      variant="ghost"
                      size="sm"
                      block
                      onClick={() => triggerToast(pay, `${pay} checkout option selected.`)}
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
                  Free curbside delivery · <strong className="font-medium text-black">{activeVariant.packages}</strong>{' '}
                  · <strong className="font-medium text-black">Est. Dec 8–19</strong> · Optional white-glove assembly at
                  checkout.
                </span>
              </div>
            </div>

            <div className="mt-10 border-t border-[#D9D9D6] pt-8">

              <div className="grid grid-cols-2 gap-4 pb-8 sm:grid-cols-4">
                {[
                  { title: 'Free Shipping', sub: 'all orders', icon: <Truck className="h-4 w-4" /> },
                  { title: '30-Day Trial', sub: 'money-back', icon: <Check className="h-4 w-4" /> },
                  { title: 'Lifetime Frame', sub: '+ 2-yr parts', icon: <Shield className="h-4 w-4" /> },
                  { title: 'Price Guarantee', sub: '3 months', icon: <Shield className="h-4 w-4" /> },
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
                  <span className="text-xs font-semibold tracking-[0.08em] uppercase text-[#5F646A]">BUILD YOUR HOME GYM</span>
                  <span className="text-xs text-[#5F646A]">Optional add-ons</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(
                    [
                      { key: 'weights', label: 'WEIGHTS', icon: <Dumbbell className="h-4 w-4" /> },
                      { key: 'bench', label: 'BENCH', icon: <SlidersHorizontal className="h-4 w-4" /> },
                      { key: 'acc', label: 'ACCESSORIES', icon: <Package className="h-4 w-4" /> },
                      { key: 'cardio', label: 'CARDIO', icon: <Heart className="h-4 w-4" /> },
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

        <PlanOneDetails selectVariant={selectComparedVariant} triggerToast={triggerToast} setLightboxPhoto={setLightboxPhoto} />

        <section className="pb-10">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16 lg:grid-cols-12">
            <figure className="lg:col-span-6">
              <img loading="lazy" decoding="async"
                src="https://merachfit.com/cdn/shop/files/P16-zt-1.jpg?width=1000"
                alt="MERACH P16 in a home gym measuring 78.74 x 69.41 x 85.08 in"
                className="w-full rounded-[6px] border border-white/15"
              />
              <figcaption className="mt-3 text-center text-xs text-[#D4D4D8]">
                78.74 × 69.41 × 85.08 in (W × D × H) — fits a standard 8 ft ceiling
              </figcaption>
            </figure>
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14C3FF]">READY TO LIFT</div>
              <h2 className="mt-2 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
                Your whole gym.
                <br />
                38 square feet.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">
                {activeVariant.name}{' '}
                <strong className="font-semibold text-white">${activeVariant.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>{' '}
                · extra $150 off with code · free gift (worth up to $249.99) · 3-month price guarantee
              </p>
              <div className="mt-7">
                <Button variant="white" size="lg" onClick={handleAddToCart}>Add to cart</Button>
              </div>
              <div className="mt-4 text-xs text-[#D4D4D8]">Free shipping · 30-day returns · Lifetime frame warranty · 0% APR available</div>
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
              src={PLAN_ONE_GALLERY[0].thumb}
              alt="MERACH P16"
              className="hidden h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1 sm:block"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-black">
                MERACH {activeVariant.name} · ${activeVariant.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="truncate text-xs text-[#5F646A]">Code −$150 · Free gift included · Est. Dec 8–19</div>
            </div>
            <Button variant="primary" size="md" onClick={handleAddToCart} className="shrink-0">Add to cart</Button>
          </div>
        </Card>
      </div>}

      <Dialog
        open={addonCat !== null}
        onClose={() => setAddonCat(null)}
        title={addonCat ? ADDONS[addonCat].title : ''}
        description="Optional home gym companions shipped with your order."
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
                      setAddedAddons((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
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
        title="Owner Photo"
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

const PlanOneDetails = memo(function PlanOneDetails({ selectVariant, setLightboxPhoto, triggerToast }: {
  selectVariant: (variant: VariantKey) => void;
  setLightboxPhoto: (photo: { full: string; alt: string }) => void;
  triggerToast: (title: string, description?: string) => void;
}) {
  const [featureTab, setFeatureTab] = useState<string>('tilt');
  const featureTabs: MerachTabItem[] = [
    { key: 'tilt', label: 'Quick-Tilt in a Single Pull' },
    { key: 'muscle', label: 'Targeted Muscle Engagement' },
    { key: 'smooth', label: 'Smooth & Natural Movement' },
    { key: 'free', label: 'Free Weight — No Angle' },
  ];
  return (
    <>
      <section className="py-6">
        <div className="overflow-hidden rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16">
          <div className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14C3FF]">UNDER THE HOOD · ANGLE SMITH</div>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">Two bar paths. One pull. 2,000-pound strong.</h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#D4D4D8]">
            The 7° rail follows the natural horizontal travel of rows, incline presses and split squats — switch
            between vertical and angled in seconds, without tools.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {featureTabs.map((ft) => {
              const active = featureTab === ft.key;
              return (
                <button
                  key={ft.key}
                  type="button"
                  onClick={() => setFeatureTab(ft.key)}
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
                src="https://merachfit.com/cdn/shop/files/P16-explore-pc-3_3.png?width=1000"
                alt="Quick-Tilt Angle Smith"
                className="w-full rounded-[6px] border border-white/10"
              />
            </div>
            <div className="lg:col-span-5">
              <div className="text-5xl font-semibold tracking-tight text-white">1 pull</div>
              <h3 className="mt-3 text-xl font-semibold text-white">Quick-Tilt in a Single Pull</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
                One pull is all it takes — switch between vertical and 7° mid-session, without tools, without leaving
                the rack.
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
                metric: '500 lb Drop Test',
                title: 'Drop-Tested Safety Arms',
                desc: 'Tested under a 500 lb drop load, with a 1,500 lb static load rating. Reinforced protection when pushing your limits.',
              },
              {
                metric: '2,000 lb Static',
                title: '3×3" Commercial Steel Frame',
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
                  onClick={() => triggerToast(tc.title, 'Lab drop-test video playback preview.')}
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
              <div className="text-sm font-semibold text-white">Independently tested to ASTM standards</div>
              <div className="mt-0.5 text-xs text-[#D4D4D8]">Full laboratory test report available — strength, safety &amp; durability verified</div>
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
              View Test Report
            </Button>
          </div>
        </div>
      </section>

      <section id="compare" className="py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">WHICH P16 IS YOURS</div>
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
        <p className="mt-3 text-center text-xs text-[#5F646A]">* ELITE illustrative price; subject to live store variant pricing · Free gift applies to both models.</p>
      </section>

      <section className="py-4">
        <div className="rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16">
          <div className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14C3FF]">ENGINEERED DETAILS</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">Every detail. Built to perform.</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D4D4D8]">
            Precision-machined pulleys, commercial 3×3" hole spacing, and integrated storage engineered for daily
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
          <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">WHAT YOU GET</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">Your strength journey, fully equipped.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5F646A]">
            19 attachments and 6 safety pieces ship free inside the box — no hidden add-ons required to train on day
            one.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card surface="white" shadow="none" className="border-[#D9D9D6] text-center">
            <div className="text-xl font-semibold text-black">19 Attachments</div>
            <div className="mt-1 text-xs text-[#5F646A]">bars, handles, straps &amp; storage</div>
          </Card>
          <Card surface="white" shadow="none" className="border-[#D9D9D6] text-center">
            <div className="text-xl font-semibold text-black">6 Safety Pieces</div>
            <div className="mt-1 text-xs text-[#5F646A]">J-cups, safety arms &amp; collars</div>
          </Card>
          <Card
            surface="white"
            shadow="none"
            className="border-[#14C3FF] bg-[#14C3FF]/10 text-center"
          >
            <div className="text-xl font-semibold text-black">$700+ Value</div>
            <div className="mt-1 text-xs text-[#18181B]">included free in the box</div>
          </Card>
        </div>

        <BoxGrid />
      </section>

      <section id="reviews" className="border-t border-[#D9D9D6] py-16">
        <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">REVIEWS</div>
        <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">The lifters have spoken.</h2>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card surface="white" shadow="none" className="border-[#D9D9D6] lg:col-span-4">
            <Rate value={4.9} allowHalf readOnly size="md" ariaLabel="4.9 out of 5 stars" />
            <div className="mt-3 text-4xl font-semibold tracking-tight text-black">
              4.9 <span className="text-lg font-normal text-[#5F646A]">/ 5</span>
            </div>
            <p className="mt-2 text-sm text-[#5F646A]">
              <strong className="font-semibold text-black">1.2k+ verified store reviews</strong> across all MERACH
              equipment.
            </p>
            <div className="mt-5 border-t border-[#D9D9D6] pt-4">
              <Link href="#reviews" variant="brand">Read all reviews</Link>
            </div>
          </Card>

          <Card surface="white" shadow="none" className="border-[#D9D9D6] lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-black">Photos from early P16 owners</span>
                <span className="text-xs text-[#5F646A]">(6)</span>
              </div>
              <Link href="#reviews" variant="brand" className="text-xs">See all photos</Link>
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
        <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">KNOW BEFORE YOU LIFT</div>
        <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">Specs &amp; Answers</h2>

        <SpecsAndFAQ />
      </section>

    </>
  );
});

const ProductGallery = memo(function ProductGallery({ triggerToast }: { triggerToast: (title: string, description?: string) => void }) {
  const [imgIndex, setImgIndex] = useState<number>(0);
  const [mediaTab, setMediaTab] = useState<string>('product');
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
          <Image
            src={PLAN_ONE_GALLERY[imgIndex].src}
            alt={PLAN_ONE_GALLERY[imgIndex].alt}
            fit="contain"
            radius="none"
            previewable
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute top-4 left-4">
            <Tag variant="soft" intent="default" icon={<Shield className="h-3.5 w-3.5" />}>
              3-Month Price Guarantee
            </Tag>
          </div>
          <div className="absolute right-4 bottom-4">
            <Button
              variant="outline"
              size="sm"
              icon={<Scan className="h-3.5 w-3.5" />}
              onClick={() => triggerToast('AR Room Preview', '38 sq ft footprint preview is ready on mobile.')}
              className="bg-white/95"
            >
              View in your room (AR)
            </Button>
          </div>
        </div>
      </Card>

      <div className="mt-3 flex flex-wrap gap-2.5">
        <GalleryThumbnails gallery={PLAN_ONE_GALLERY} active={imgIndex} onSelect={setImgIndex} />
        <button
          type="button"
          onClick={() => setImgIndex((prev) => (prev + 1) % PLAN_ONE_GALLERY.length)}
          className="flex h-16 w-20 cursor-pointer items-center justify-center rounded-[6px] border border-[#D9D9D6] bg-white text-xs font-semibold text-[#5F646A] hover:border-black hover:text-black"
        >
          +19
        </button>
      </div>

      <div className="mt-4 border-b border-[#D9D9D6] pb-4">
        <h3 className="text-base font-semibold tracking-tight text-black">MERACH P16 All-in-one Strength System</h3>
        <p className="mt-1 text-sm text-[#5F646A]">Free-weight feel with 7° + vertical Smith backup in 38 sq ft.</p>
      </div>
    </div>
  );
});
