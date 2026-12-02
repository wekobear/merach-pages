import { memo, useState } from 'react';
import {
  Check,
  Coins,
  Copy,
  CreditCard,
  FileText,
  Gift,
  Headphones,
  Image as ImageIcon,
  Play,
  Shield,
  Truck,
} from 'lucide-react';
import {
  Button,
  Checkbox,
  Collapse,
  Dialog,
  Image,
  Link,
  Price,
  Rate,
  Tag,
  Toast,
} from '@/components/merach-ui';
import type {
  MerachCollapseItem,
} from '@/components/merach-ui';
import { BoxGrid, Comparison, GalleryThumbnails, PlanHeader, ReviewCards, SpecsAndFAQ } from './Sections';
import { GALLERY, GIFTS, INLINE_ACCESSORIES, VARIANTS } from './data.ts';
import type { GiftId, VariantKey } from './data.ts';
import { EARLY_BIRD_DISCOUNT, formatMoney, quote } from './pricing.ts';
import { usePurchaseFeedback, type PlanProps } from './purchase';

export default function PlanTwo({ planSwitcher }: PlanProps) {
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [giftId, setGiftId] = useState<GiftId>('plates');
  const [selectedAcc, setSelectedAcc] = useState<Record<string, boolean>>({});
  const [activeAnchor, setActiveAnchor] = useState<string>('overview');
  const [cartCount, setCartCount] = useState<number>(0);
  const [accModal, setAccModal] = useState<(typeof INLINE_ACCESSORIES)[number] | null>(null);
  const { copied, toast, triggerToast, handleCopyCode, closeToast } = usePurchaseFeedback();
  const activeVariant = VARIANTS[variant];
  const { price: grandTotal, accessories: accessoriesTotal, gift, monthly } = quote(
    variant, giftId, INLINE_ACCESSORIES.filter(({ id }) => selectedAcc[id]),
  );
  const selectedGiftName = gift.name;

  const handleAddToCart = (mode: 'cart' | 'buy') => {
    setCartCount((c) => c + 1);
    triggerToast(
      mode === 'buy' ? 'Proceeding to Express Checkout' : `MERACH ${activeVariant.name} added to cart`,
      `Total $${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} · Includes ${selectedGiftName}`
    );
  };

  const policyCollapse: MerachCollapseItem[] = [
    {
      key: 'shipping',
      title: (
        <span className="inline-flex items-center gap-2.5 text-sm font-medium text-black">
          <Truck className="h-4 w-4 text-[#5F646A]" />
          Free Shipping | 30-Day Returns | Lifetime Frame Warranty
        </span>
      ),
      content:
        'Free curbside delivery across the contiguous US. 30-day money-back trial with freight pick-up arranged by MERACH.',
    },
    {
      key: 'promo',
      title: (
        <span className="inline-flex items-center gap-2.5 text-sm font-medium text-black">
          <Gift className="h-4 w-4 text-[#5F646A]" />
          Early-Bird Extra $150 Off (Code: P16-150OFF)
        </span>
      ),
      content: (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5F646A]">
          <span>Use code P16-150OFF at checkout · 187/300 spots claimed.</span>
          <Button
            variant="outline"
            size="sm"
            icon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            onClick={handleCopyCode}
          >
            {copied ? 'Copied' : 'Copy Code'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#18181B] pb-24">

      <div className="bg-[#040507] px-4 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 md:px-6">
          <span className="font-medium text-white/95">ASTM Lab Certified Commercial Home Gym · Free Gift Worth Up to $249.99</span>
          <div className="hidden items-center gap-4 text-white/80 sm:flex">
            <span>Free Shipping on All P16 Orders</span>
            <span className="text-white/60">|</span>
            <span>United States (English / USD)</span>
          </div>
        </div>
      </div>

      <PlanHeader planSwitcher={planSwitcher} cartCount={cartCount}
        compact onCart={() => triggerToast('Shopping Cart', `${cartCount} item(s) in cart.`)} />

      <main id="p2-top" className="mx-auto max-w-[1360px] px-4 md:px-9">
        <section id="p2-buy" className="grid grid-cols-1 items-start gap-10 py-8 lg:grid-cols-12 lg:gap-14 lg:py-12">

          <ProductGallery />

          <div className="space-y-7 lg:col-span-5">

            <div>
              <div className="mb-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#D32F2F]">NEW RELEASE</div>
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-black sm:text-[40px] sm:leading-[1.1]">MERACH P16</h1>
              <p className="mt-1 text-base text-[#5F646A]">All-in-one Angled Smith Machine</p>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#5F646A]">
                <Rate value={4.9} allowHalf readOnly size="sm" ariaLabel="4.9 out of 5 stars" />
                <span className="font-semibold text-black">4.9</span>
                <Link href="#p2-reviews" variant="default" className="text-xs">1.2k+ reviews</Link>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Price
                  price={activeVariant.price}
                  originalPrice={activeVariant.price + EARLY_BIRD_DISCOUNT}
                  symbol="$"
                  size="xl"
                  tone="default"
                />
                <span className="rounded-[4px] bg-[#D32F2F] px-2.5 py-1 text-xs font-semibold text-white">Save $150</span>
              </div>
            </div>

            <div className="divide-y divide-[#E5E5EA] rounded-[6px] bg-[#F6F6F6] px-4 py-1 text-xs">
              <div className="flex items-center gap-3 py-3.5">
                <CreditCard className="h-4 w-4 shrink-0 text-[#5F646A]" />
                <div className="flex flex-wrap items-center gap-1.5 text-[#18181B]">
                  <span className="rounded-[4px] bg-white px-2 py-0.5 font-semibold text-[#0077A8]">Zero interest</span>
                  <span>
                    or as low as <strong className="font-semibold">{formatMoney(monthly)}/mo</strong> ·{' '}
                    <Link href="#p2-specs" variant="brand" className="text-xs">HSA/FSA eligible</Link>
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3 text-[#18181B]">
                  <Coins className="h-4 w-4 shrink-0 text-[#5F646A]" />
                  <span>
                    Code <strong className="font-semibold">P16-150OFF</strong> · Extra $150 off (187/300 claimed)
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={handleCopyCode} className="bg-white">{copied ? 'Copied' : 'Copy'}</Button>
              </div>
            </div>

            <div className="rounded-[6px] bg-[#F6F6F6] p-5">
              <ul className="space-y-2 text-xs leading-relaxed text-[#18181B]">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <span>Dual 7° + Vertical Smith bar paths — switch mid-session with one pull.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <span>2,000 lb commercial 3×3&quot; 14-gauge steel frame, ASTM lab drop-tested.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <span>2:1 independent cable crossover with 31 pulley heights in 38 sq ft.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <span>19 attachments + 6 safety pieces ($700+ value) ship free inside the box.</span>
                </li>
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
                      onClick={() => setVariant(key)}
                      className={`merach-card-hover-shadow w-full cursor-pointer rounded-[6px] border p-4 text-left transition-all ${
                        selected
                          ? 'border-2 border-[#0077A8] bg-[#14C3FF]/[0.04]'
                          : 'border-[#E5E5EA] bg-white hover:border-[#0077A8]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-black">MERACH {item.name}</div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="text-sm font-semibold text-black tabular-nums">
                              ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              {key === 'elite' ? '*' : ''}
                            </span>
                            <s className="text-xs text-[#5F646A]">
                              ${(item.price + EARLY_BIRD_DISCOUNT).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </s>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-[4px] bg-[#B93812]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B93812]">{key === 'elite' ? 'Save $150 · Stacks Included' : 'Save $150'}</span>
                      </div>
                      <div className="mt-2 text-xs text-[#5F646A]">{item.shortSpec} · {item.subSpec}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-black">Free Early-Bird Gift</h2>
                <span className="text-xs text-[#066A50] font-medium">Choose 1 · Included Free</span>
              </div>
              <div className="space-y-2.5">
                {GIFTS.map((gift) => {
                  const selected = giftId === gift.id;
                  return (
                    <button
                      key={gift.id}
                      type="button"
                      onClick={() => setGiftId(gift.id)}
                      className={`merach-card-hover-shadow flex w-full cursor-pointer items-center gap-3.5 rounded-[6px] border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-2 border-[#0077A8] bg-[#14C3FF]/[0.04]'
                          : 'border-[#E5E5EA] bg-white hover:border-[#0077A8]'
                      }`}
                    >
                      <img loading="lazy" decoding="async"
                        src={gift.img}
                        alt={gift.name}
                        className="h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-black">{gift.name}</div>
                        <div className="mt-0.5 text-xs text-[#5F646A]">{gift.desc}</div>
                      </div>
                      <span className="text-xs font-semibold text-[#066A50]">FREE</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-black">Accessories</h2>
                <span className="text-xs text-[#5F646A]">Optional add-ons</span>
              </div>
              <div className="space-y-2.5">
                {INLINE_ACCESSORIES.map((acc) => {
                  const checked = Boolean(selectedAcc[acc.id]);
                  return (
                    <div
                      key={acc.id}
                      className={`merach-card-hover-shadow flex items-center gap-3 rounded-[6px] border p-3.5 transition-all ${
                        checked ? 'border-[#0077A8] bg-[#14C3FF]/[0.04]' : 'border-[#E5E5EA] bg-white'
                      }`}
                    >
                      <Checkbox
                        checked={checked}
                        onChange={(val) => setSelectedAcc((prev) => ({ ...prev, [acc.id]: val }))}
                        ariaLabel={`Add ${acc.name}`}
                      />
                      <img loading="lazy" decoding="async"
                        src={acc.img}
                        alt={acc.name}
                        className="h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-black">{acc.name}</div>
                        <div className="mt-0.5 text-xs font-semibold text-[#18181B] tabular-nums">${acc.price.toFixed(2)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAccModal(acc)}
                        className="shrink-0 cursor-pointer text-xs font-medium text-[#0077A8] hover:underline"
                      >
                        Learn More
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[6px] bg-[#F6F6F6] p-5">
              <div className="flex items-center gap-3.5 border-b border-[#E5E5EA] pb-4">
                <img loading="lazy" decoding="async"
                  src={GALLERY[0].thumb}
                  alt="Selected P16"
                  className="h-12 w-12 rounded-[4px] bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-black">MERACH {activeVariant.name} | {selectedGiftName}</div>
                  <div className="mt-0.5 text-xs text-[#5F646A]">
                    {accessoriesTotal > 0
                      ? `Includes +$${accessoriesTotal.toFixed(2)} selected accessories`
                      : 'Free gift & 19 attachments included'}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Price price={grandTotal} symbol="$" size="lg" tone="default" />
                  <span className="rounded-[4px] bg-[#D32F2F] px-2 py-0.5 text-[11px] font-semibold text-white">Save $150</span>
                </div>
                <p className="mt-1.5 text-xs text-[#5F646A]">
                  Estimated arrival date: <strong className="font-medium text-black">Dec 08 – Dec 19</strong> ·{' '}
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
                    Add to Cart
                  </Button>
                  <Button variant="primary" size="lg" block onClick={() => handleAddToCart('buy')}>
                    Buy Now
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <Collapse items={policyCollapse} accordion />
              <div className="flex items-center gap-2.5 border-b border-[#E5E5EA] pb-4 text-sm font-medium text-black">
                <Headphones className="h-4 w-4 text-[#5F646A]" />
                <span>24/7 Customer Support &amp; White-Glove Assembly</span>
              </div>
              <div>
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-black">
                  <CreditCard className="h-4 w-4 text-[#5F646A]" />
                  <span>Payment Method</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Shop Pay', 'Klarna', 'HSA / FSA', 'Visa', 'Mastercard', 'Apple Pay'].map((m) => (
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
            { id: 'box', label: 'In the Box', href: '#p2-box' },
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
            <div className="hidden text-xs text-[#5F646A] sm:block">Estimated arrival date: Dec 08 – Dec 19 · {selectedGiftName} included</div>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:gap-5">
            <div className="hidden text-right md:block">
              <div className="flex items-center justify-end gap-2">
                <span className="text-lg font-semibold text-black tabular-nums">${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                <span className="rounded-[4px] bg-[#D32F2F] px-2 py-0.5 text-[11px] font-semibold text-white">Save $150</span>
              </div>
              <div className="text-[11px] text-[#5F646A]">Tax excluded · Free shipping</div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Button variant="outline" size="md" onClick={() => handleAddToCart('cart')} className="shrink-0 bg-white">
                Add to Cart
              </Button>
              <Button variant="primary" size="md" className="shrink-0" onClick={() => handleAddToCart('buy')}>
                Buy Now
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
            <div className="text-base font-semibold text-black">${accModal.price.toFixed(2)}</div>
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
          <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">OVERVIEW</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-5xl">Two Bar Paths. Commercial Strength.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#5F646A]">
            Engineered to replace an entire commercial rack, Smith machine, and dual cable crossover in 38 square feet.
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
              <span className="text-xs font-semibold tracking-wider uppercase text-[#14C3FF]">1-PULL QUICK-TILT</span>
              <h3 className="mt-1 text-2xl font-semibold text-white">7° + Vertical Dual Paths</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">Switch between angled and vertical travel mid-workout without tools.</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-5 min-h-[210px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=800"
              alt="2:1 Cable Crossover"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <h3 className="text-xl font-semibold text-white">2:1 Independent Cable Crossover</h3>
              <p className="mt-1 text-xs text-white/85">Machined aluminum pulleys · 31 height positions</p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[6px] bg-[#040507] p-6 text-white md:col-span-3 min-h-[210px]">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#14C3FF]">ASTM LAB TESTED</span>
            <div>
              <div className="text-4xl font-semibold tracking-tight text-white">2,000 lb</div>
              <p className="mt-1 text-xs text-white/80">Total load · 500 lb drop-tested safety arms</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 min-h-[210px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=800"
              alt="3x3 Uprights"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <h3 className="text-lg font-semibold text-white">3×3&quot; Commercial Uprights</h3>
              <p className="mt-1 text-xs text-white/85">14-gauge steel with 1 in holes on 2 in centers</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 min-h-[210px]">
            <img loading="lazy" decoding="async"
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=800"
              alt="Weight Stack + Plate Load"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/75 to-black/75 p-6 flex flex-col justify-end">
              <h3 className="text-lg font-semibold text-white">Up to 365 lb Per Side</h3>
              <p className="mt-1 text-xs text-white/85">Dual 145 lb weight stacks + 220 lb plate load (ELITE)</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#E5E5EA] bg-[#F6F6F6] px-6 py-4">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-[#0077A8]" />
            <div>
              <div className="text-sm font-semibold text-black">Independently tested to ASTM standards</div>
              <div className="text-xs text-[#5F646A]">Full laboratory strength, safety &amp; durability report</div>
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
            View Test Report
          </Button>
        </div>
      </section>

      <section id="p2-compare" className="bg-[#F6F6F6] py-16">
        <div className="mx-auto max-w-[1360px] px-4 md:px-9">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">P16 PRO vs. ELITE</h2>
            <p className="mt-2 text-sm text-[#5F646A]">Identical commercial frame and cables — choose plate-loaded or dual built-in weight stacks.</p>
          </div>
          <Comparison compact />
        </div>
      </section>

      <section id="p2-box" className="mx-auto max-w-[1360px] px-4 py-16 md:px-9">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black">19 Attachments Included Free</h2>
            <p className="mt-1.5 text-sm text-[#5F646A]">Over $700 in commercial attachments &amp; safety hardware inside the box.</p>
          </div>
          <Tag intent="brand" variant="solid">
            $700+ Value Included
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
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black">Verified Customer Reviews</h2>
            <div className="mt-2 flex items-center gap-2 text-sm text-[#5F646A]">
              <Rate value={4.9} allowHalf readOnly size="sm" ariaLabel="4.9 out of 5 stars" />
              <span className="font-semibold text-black">4.9 / 5</span>
              <span>based on 1.2k+ MERACH store reviews</span>
            </div>
          </div>
        </div>
        <ReviewCards compact />
      </section>

    </>
  );
});

const ProductGallery = memo(function ProductGallery() {
  const [imgIdx, setImgIdx] = useState<number>(0);
  const [mediaMode, setMediaMode] = useState<'gallery' | 'video'>('gallery');
  return (
    <div className="lg:sticky lg:top-24 lg:col-span-7">
      <div className="relative flex aspect-[4/3.6] items-center justify-center overflow-hidden rounded-[6px] bg-[#F6F6F6] p-6 sm:p-10">
        {mediaMode === 'gallery' ? (
          <Image
            src={GALLERY[imgIdx].src}
            alt={GALLERY[imgIdx].alt}
            fit="contain"
            radius="none"
            previewable
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-white">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </div>
            <div>
              <div className="text-base font-semibold text-black">MERACH P16 7° Quick-Tilt &amp; 500 lb Drop Test</div>
              <p className="mt-1 text-xs text-[#5F646A]">Official product walkthrough &amp; ASTM lab demonstration</p>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-1.5 rounded-[4px] bg-white px-2.5 py-1.5 text-xs font-semibold text-black border border-[#E5E5EA]">
          <Shield className="h-3.5 w-3.5 text-[#0077A8]" />
          ASTM Certified
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <GalleryThumbnails gallery={GALLERY} compact active={mediaMode === 'gallery' ? imgIdx : null}
          onSelect={(index) => { setMediaMode('gallery'); setImgIdx(index); }} />
      </div>

      <div className="mt-4 flex items-center justify-center gap-2.5">
        <Button
          variant={mediaMode === 'gallery' ? 'primary' : 'secondary'}
          size="sm"
          icon={<ImageIcon className="h-3.5 w-3.5" />}
          onClick={() => setMediaMode('gallery')}
        >
          Gallery
        </Button>
        <Button
          variant={mediaMode === 'video' ? 'primary' : 'secondary'}
          size="sm"
          icon={<Play className="h-3.5 w-3.5" />}
          onClick={() => setMediaMode('video')}
        >
          Video
        </Button>
      </div>
    </div>
  );
});
