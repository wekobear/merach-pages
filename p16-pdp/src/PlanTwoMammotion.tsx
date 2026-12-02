import { useState } from 'react';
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
  Card,
  Checkbox,
  Collapse,
  Comment,
  Descriptions,
  Dialog,
  Image,
  Link,
  Price,
  Rate,
  Table,
  Tag,
  Toast,
} from '@/components/merach-ui';
import type {
  MerachCollapseItem,
  MerachDescriptionItem,
  MerachTableColumn,
} from '@/components/merach-ui';

type VariantKey = 'pro' | 'elite';

interface VariantData {
  name: string;
  price: number;
  originalPrice: number;
  monthly: string;
  packages: string;
  specLine: string;
  badge: string;
}

const VARIANTS: Record<VariantKey, VariantData> = {
  pro: {
    name: 'MERACH P16 PRO',
    price: 2299.99,
    originalPrice: 2449.99,
    monthly: '$575.00',
    packages: '7 packages',
    specLine: '220 lb/side · Plate-loaded · Bring your own Olympic plates',
    badge: 'Save $150',
  },
  elite: {
    name: 'MERACH P16 ELITE',
    price: 2999.99,
    originalPrice: 3149.99,
    monthly: '$750.00',
    packages: '11 packages',
    specLine: 'Dual 145 lb weight stacks · 365 lb/side · No plates needed',
    badge: 'Save $150 · Stacks Included',
  },
};

const GALLERY = [
  {
    src: 'https://merachfit.com/cdn/shop/files/P16-BF-price-gurantee_1.png?width=1000',
    thumb: 'https://merachfit.com/cdn/shop/files/P16-BF-price-gurantee_1.png?width=160',
    alt: 'MERACH P16 Angled Smith Machine Front View',
  },
  {
    src: 'https://merachfit.com/cdn/shop/files/P16B2-bf-price-gurantee.png?width=1000',
    thumb: 'https://merachfit.com/cdn/shop/files/P16B2-bf-price-gurantee.png?width=160',
    alt: 'MERACH P16 ELITE Dual Weight Stacks',
  },
  {
    src: 'https://merachfit.com/cdn/shop/files/P16-zt-1.jpg?width=1000',
    thumb: 'https://merachfit.com/cdn/shop/files/P16-zt-1.jpg?width=160',
    alt: 'MERACH P16 Home Gym Setup',
  },
  {
    src: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=1000',
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=160',
    alt: 'MERACH P16 3x3 Commercial Steel Uprights',
  },
  {
    src: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=1000',
    thumb: 'https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=160',
    alt: 'MERACH P16 2:1 Cable Crossover',
  },
];

const GIFTS = [
  {
    id: 'plates',
    name: 'Bumper Plates 100 lb',
    desc: 'Commercial rubber plates · Worth $249.99',
    img: 'https://merachfit.com/cdn/shop/files/P15B-100.png?width=120',
  },
  {
    id: 'bench',
    name: 'Adjustable Weight Bench',
    desc: 'Incline, flat & decline · Worth $199.99',
    img: 'https://merachfit.com/cdn/shop/files/P14-bench-1.jpg?width=120',
  },
];

const INLINE_ACCESSORIES = [
  {
    id: 'p18',
    name: 'FID Adjustable Bench P18 · 1,700 lb',
    price: 329.99,
    img: 'https://merachfit.com/cdn/shop/files/P18-ZT_2.jpg?width=120',
    detail: 'Heavy-duty 1,700 lb rated commercial bench with 7 backrest positions and transport wheels.',
  },
  {
    id: 'tiles',
    name: 'Interlocking Rubber Floor Tiles',
    price: 89.99,
    img: 'https://merachfit.com/cdn/shop/files/1-5_509bb149-721b-4f90-aa85-f73341c633d1.jpg?width=120',
    detail: 'High-density shock-absorbing tiles sized for the 38 sq ft P16 footprint.',
  },
  {
    id: 'change',
    name: 'MERACH Change Weight Plates (1.25–17.5 lb)',
    price: 79.99,
    img: 'https://merachfit.com/cdn/shop/files/P15B-100.png?width=120',
    detail: 'Micro-loading fractional plates for progressive overload on Smith and cable lifts.',
  },
];

const BOX_ITEMS = [
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_13.jpg?width=200', name: 'Curl bar ×1', value: '$59' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_14.jpg?width=200', name: 'Straight bar ×1', value: '$69' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_15.jpg?width=200', name: 'T-bar ×1', value: '$49' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_16.jpg?width=200', name: 'Triceps rope ×1', value: '$19' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_17.jpg?width=200', name: 'Ankle strap ×1', value: '$15' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_2.jpg?width=200', name: 'Cable handles ×2', value: '$39' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_8.jpg?width=200', name: 'Safety arms pair', value: '$129' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_7.jpg?width=200', name: 'Sandwich J-hooks', value: '$69' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_10.jpg?width=200', name: '360° landmine', value: '$79' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_11.jpg?width=200', name: 'Row footboard', value: '$49' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_3.jpg?width=200', name: '11-pos leg holder', value: '$59' },
  { img: 'https://merachfit.com/cdn/shop/files/p16-box_12.jpg?width=200', name: 'Pegboard + 8 hooks', value: '$89' },
];

interface CompareRow extends Record<string, unknown> {
  id: string;
  feature: string;
  pro: string;
  elite: string;
}

const COMPARE_ROWS: CompareRow[] = [
  { id: '1', feature: 'Resistance per side', pro: '220 lb (plate-loaded)', elite: '365 lb (145 lb stack + 220 lb plates)' },
  { id: '2', feature: 'Dual weight stacks', pro: '—', elite: '145 lb × 2, magnetic selector pins' },
  { id: '3', feature: 'Setup experience', pro: 'Load your own plates', elite: 'Ready out of the box — zero plates needed' },
  { id: '4', feature: 'Packages shipped', pro: '7 boxes', elite: '11 boxes' },
  { id: '5', feature: 'Frame & Smith rail', pro: '3×3" uprights · 7° + vertical · 2:1 cables', elite: '3×3" uprights · 7° + vertical · 2:1 cables' },
  { id: '6', feature: 'Early-Bird price', pro: '$2,149.99 (reg. $2,299.99)', elite: '$2,849.99* (reg. $2,999.99)' },
];

const SPEC_ITEMS: MerachDescriptionItem[] = [
  { key: 'fp', label: 'Footprint', value: '38 sq ft' },
  { key: 'dim', label: 'Dimensions (W×D×H)', value: '78.74 × 69.41 × 85.08 in' },
  { key: 'ceil', label: 'Min. ceiling height', value: '96 in (8 ft) recommended' },
  { key: 'up', label: 'Uprights', value: '3×3 in, 14-gauge steel' },
  { key: 'sm', label: 'Smith machine', value: 'Vertical or 7° · 20 lock points · 35 lb bar' },
  { key: 'cb', label: 'Cable system', value: '2:1 ratio · 31 pulley heights' },
  { key: 'res', label: 'Resistance per side', value: '220 lb (PRO) · 365 lb (ELITE)' },
  { key: 'sa', label: 'Safety arms', value: '500 lb drop · 1,500 lb static' },
  { key: 'war', label: 'Warranty', value: 'Lifetime frame · 2-yr parts', span: 2 },
];

const FAQ_ITEMS: MerachCollapseItem[] = [
  {
    key: 'q1',
    title: 'How much ceiling height do I need?',
    content: 'At least 96 in (8 ft) is recommended. The steel frame stands 85.08 in tall.',
  },
  {
    key: 'q2',
    title: "What's the difference between P16 PRO and ELITE?",
    content: 'Same commercial 3×3" frame, 7°/vertical Smith machine, and 2:1 cables. PRO is plate-loaded (220 lb/side). ELITE adds dual 145 lb weight stacks for 365 lb/side.',
  },
  {
    key: 'q3',
    title: 'How long does delivery take, and how hard is assembly?',
    content: 'Free curbside delivery in 7 boxes (PRO) or 11 boxes (ELITE), typically 2–3 weeks. Two people take 3–5 hours, or book white-glove assembly at checkout.',
  },
  {
    key: 'q4',
    title: "What's your return policy on a machine this size?",
    content: '30-day money-back guarantee. We arrange freight pick-up so you do not need to re-pack all boxes.',
  },
];

interface PlanTwoProps {
  planSwitcher: React.ReactNode;
}

export default function PlanTwoMammotion({ planSwitcher }: PlanTwoProps) {
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [giftId, setGiftId] = useState<string>('plates');
  const [selectedAcc, setSelectedAcc] = useState<Record<string, boolean>>({});
  const [imgIdx, setImgIdx] = useState<number>(0);
  const [mediaMode, setMediaMode] = useState<'gallery' | 'video'>('gallery');
  const [activeAnchor, setActiveAnchor] = useState<string>('overview');
  const [cartCount, setCartCount] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [accModal, setAccModal] = useState<(typeof INLINE_ACCESSORIES)[number] | null>(null);
  const [toast, setToast] = useState<{ open: boolean; title: string; desc?: string }>({
    open: false,
    title: '',
  });

  const activeVariant = VARIANTS[variant];
  const accessoriesTotal = INLINE_ACCESSORIES.reduce(
    (sum, item) => (selectedAcc[item.id] ? sum + item.price : sum),
    0
  );
  const grandTotal = activeVariant.price + accessoriesTotal;
  const selectedGiftName = GIFTS.find((g) => g.id === giftId)?.name ?? 'Free Gift';

  const triggerToast = (title: string, desc?: string) => setToast({ open: true, title, desc });

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('P16-150OFF').catch(() => {});
    }
    setCopied(true);
    triggerToast('Code P16-150OFF copied', 'Apply at checkout for an extra $150 off.');
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleAddToCart = (mode: 'cart' | 'buy') => {
    setCartCount((c) => c + 1);
    triggerToast(
      mode === 'buy' ? 'Proceeding to Express Checkout' : `${activeVariant.name} added to cart`,
      `Total $${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} · Includes ${selectedGiftName}`
    );
  };

  const compareColumns: Array<MerachTableColumn<CompareRow>> = [
    {
      key: 'feature',
      title: 'Specification',
      dataIndex: 'feature',
      width: '28%',
      render: (val) => <span className="font-medium text-[#5F646A]">{String(val)}</span>,
    },
    {
      key: 'pro',
      title: 'P16 PRO',
      dataIndex: 'pro',
      width: '36%',
    },
    {
      key: 'elite',
      title: (
        <span className="inline-flex items-center gap-2">
          <span>P16 ELITE</span>
          <Tag intent="brand" variant="solid" size="sm">
            Most Complete
          </Tag>
        </span>
      ),
      dataIndex: 'elite',
      width: '36%',
      render: (val) => <span className="font-medium text-black">{String(val)}</span>,
    },
  ];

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
      {/* Mammotion-style Top Utility Strip */}
      <div className="bg-[#040507] px-4 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 md:px-6">
          <span className="font-medium text-white/95">
            ASTM Lab Certified Commercial Home Gym · Free Gift Worth Up to $249.99
          </span>
          <div className="hidden items-center gap-4 text-white/80 sm:flex">
            <span>Free Shipping on All P16 Orders</span>
            <span className="text-white/30">|</span>
            <span>United States (English / USD)</span>
          </div>
        </div>
      </div>

      {/* Clean White Header with Top-Right Plan Switcher */}
      <header className="sticky top-0 z-40 border-b border-[#E5E5EA] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 md:px-9">
          <div className="flex items-center gap-8">
            <a href="#p2-top" aria-label="MERACH" className="inline-flex items-center gap-2.5">
              <img
                src="./assets/merach-logo-dark.svg"
                alt="MERACH"
                width={97}
                height={20}
                className="block h-[20px] w-auto"
              />
              <span className="hidden border-l border-[#D9D9D6] pl-2.5 text-xs font-semibold tracking-wider text-[#5F646A] sm:inline">
                STORE
              </span>
            </a>
            <nav className="hidden items-center gap-6 text-sm font-medium text-[#18181B] lg:flex">
              <a href="#p2-buy" className="text-[#B93812] hover:opacity-75">
                Promotions
              </a>
              <a href="#p2-overview" className="hover:text-[#0077A8]">
                Smith Machines
              </a>
              <a href="#p2-box" className="hover:text-[#0077A8]">
                Accessories
              </a>
              <a href="#p2-specs" className="hover:text-[#0077A8]">
                Specs
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => triggerToast('Shopping Cart', `${cartCount} item(s) in cart.`)}
              className="hidden cursor-pointer text-sm font-medium text-[#18181B] hover:text-[#0077A8] sm:inline"
            >
              Cart ({cartCount})
            </button>
            {planSwitcher}
          </div>
        </div>
      </header>

      {/* Main Buy Section — Mammotion Clean White Studio Layout */}
      <main id="p2-top" className="mx-auto max-w-[1360px] px-4 md:px-9">
        <section id="p2-buy" className="grid grid-cols-1 items-start gap-10 py-8 lg:grid-cols-12 lg:gap-14 lg:py-12">
          {/* Left Sticky Studio Gallery (7 cols) */}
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

              {/* Subtle Top-Left ASTM Badge */}
              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-1.5 rounded-[4px] bg-white px-2.5 py-1.5 text-xs font-semibold text-black border border-[#E5E5EA]">
                <Shield className="h-3.5 w-3.5 text-[#0077A8]" />
                ASTM Certified
              </div>
            </div>

            {/* Centered Thumbnails */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {GALLERY.map((item, i) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => {
                    setMediaMode('gallery');
                    setImgIdx(i);
                  }}
                  aria-label={`Select gallery image ${i + 1}`}
                  className={`h-14 w-14 cursor-pointer overflow-hidden rounded-[4px] border bg-[#F6F6F6] p-1 transition-colors ${
                    mediaMode === 'gallery' && imgIdx === i
                      ? 'border-2 border-[#0077A8]'
                      : 'border-[#E5E5EA] hover:border-black'
                  }`}
                >
                  <img src={item.thumb} alt={item.alt} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>

            {/* Mammotion Signature Centered Gallery / Video Toggle */}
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

          {/* Right Configurator Column (5 cols) — Mammotion Flow */}
          <div className="space-y-7 lg:col-span-5">
            {/* Title, Subtitle, Rating & Price */}
            <div>
              <div className="mb-1.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#D32F2F]">
                NEW RELEASE
              </div>
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-black sm:text-[40px] sm:leading-[1.1]">
                MERACH P16
              </h1>
              <p className="mt-1 text-base text-[#5F646A]">All-in-one Angled Smith Machine</p>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#5F646A]">
                <Rate value={4.9} allowHalf readOnly size="sm" ariaLabel="4.9 out of 5 stars" />
                <span className="font-semibold text-black">4.9</span>
                <Link href="#p2-reviews" variant="default" className="text-xs">
                  1.2k+ reviews
                </Link>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Price
                  price={activeVariant.price}
                  originalPrice={activeVariant.originalPrice}
                  symbol="$"
                  size="xl"
                  tone="default"
                />
                <span className="rounded-[4px] bg-[#D32F2F] px-2.5 py-1 text-xs font-semibold text-white">
                  Save $150
                </span>
              </div>
            </div>

            {/* Mammotion Financing + Rewards Soft Gray Card */}
            <div className="divide-y divide-[#E5E5EA] rounded-[6px] bg-[#F6F6F6] px-4 py-1 text-xs">
              <div className="flex items-center gap-3 py-3.5">
                <CreditCard className="h-4 w-4 shrink-0 text-[#5F646A]" />
                <div className="flex flex-wrap items-center gap-1.5 text-[#18181B]">
                  <span className="rounded-[4px] bg-[#14C3FF]/20 px-2 py-0.5 font-semibold text-[#0077A8]">
                    Zero interest
                  </span>
                  <span>
                    or as low as <strong className="font-semibold">{activeVariant.monthly}/mo</strong> ·{' '}
                    <Link href="#p2-specs" variant="brand" className="text-xs">
                      HSA/FSA eligible
                    </Link>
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
                <Button variant="outline" size="sm" onClick={handleCopyCode} className="bg-white">
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>

            {/* Mammotion 4-Bullet Product Highlights Box */}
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
                <Link href="#p2-overview" variant="brand" className="text-xs font-medium">
                  Learn more
                </Link>
              </div>
            </div>

            {/* Model Selector (Mammotion Clean Bordered Vertical Cards) */}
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
                          <div className="text-sm font-semibold text-black">{item.name}</div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="text-sm font-semibold text-black tabular-nums">
                              ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              {key === 'elite' ? '*' : ''}
                            </span>
                            <s className="text-xs text-[#5F646A]">
                              ${item.originalPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </s>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-[4px] bg-[#B93812]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B93812]">
                          {item.badge}
                        </span>
                      </div>
                      <div className="mt-2 text-xs text-[#5F646A]">{item.specLine}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Free Early-Bird Gift */}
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
                      <img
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

            {/* Mammotion Signature Inline Accessories Checklist */}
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
                      <img
                        src={acc.img}
                        alt={acc.name}
                        className="h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-black">{acc.name}</div>
                        <div className="mt-0.5 text-xs font-semibold text-[#18181B] tabular-nums">
                          ${acc.price.toFixed(2)}
                        </div>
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

            {/* Mammotion Order Summary & Dual Side-by-Side CTA Box */}
            <div className="rounded-[6px] bg-[#F6F6F6] p-5">
              <div className="flex items-center gap-3.5 border-b border-[#E5E5EA] pb-4">
                <img
                  src={GALLERY[0].thumb}
                  alt="Selected P16"
                  className="h-12 w-12 rounded-[4px] bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-black">
                    {activeVariant.name} | {selectedGiftName}
                  </div>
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
                  <span className="rounded-[4px] bg-[#D32F2F] px-2 py-0.5 text-[11px] font-semibold text-white">
                    Save $150
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#5F646A]">
                  Estimated arrival date: <strong className="font-medium text-black">Dec 08 – Dec 19</strong> ·{' '}
                  {activeVariant.packages}
                </p>

                {/* Mammotion 50/50 Side-by-Side Buttons */}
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

            {/* Policy / Support / Payment Strip */}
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

      {/* Mammotion Centered Sticky Section Anchor Sub-Nav */}
      <div className="sticky top-16 z-30 border-y border-[#E5E5EA] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-center gap-8 overflow-x-auto px-4">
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
                    ? 'border-black text-black'
                    : 'border-transparent text-[#5F646A] hover:text-black'
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </div>
      </div>

      {/* Mammotion-style Bento Feature Overview Grid */}
      <section id="p2-overview" className="mx-auto max-w-[1360px] px-4 py-16 md:px-9">
        <div className="mb-10 text-center">
          <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">OVERVIEW</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-5xl">
            Two Bar Paths. Commercial Strength.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#5F646A]">
            Engineered to replace an entire commercial rack, Smith machine, and dual cable crossover in 38 square feet.
          </p>
        </div>

        {/* Asymmetric Visual Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Tall Left Hero Feature Card */}
          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 md:row-span-2 min-h-[380px]">
            <img
              src="https://merachfit.com/cdn/shop/files/P16-explore-pc-3_3.png?width=1000"
              alt="Quick-Tilt 7 degree Smith rail"
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-6 flex flex-col justify-end">
              <span className="text-xs font-semibold tracking-wider uppercase text-[#14C3FF]">1-PULL QUICK-TILT</span>
              <h3 className="mt-1 text-2xl font-semibold text-white">7° + Vertical Dual Paths</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                Switch between angled and vertical travel mid-workout without tools.
              </p>
            </div>
          </div>

          {/* Top Middle Wide Card */}
          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-5 min-h-[210px]">
            <img
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_9.jpg?width=800"
              alt="2:1 Cable Crossover"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-6 flex flex-col justify-end">
              <h3 className="text-xl font-semibold text-white">2:1 Independent Cable Crossover</h3>
              <p className="mt-1 text-xs text-white/85">Machined aluminum pulleys · 31 height positions</p>
            </div>
          </div>

          {/* Top Right Stat Card */}
          <div className="flex flex-col justify-between rounded-[6px] bg-[#040507] p-6 text-white md:col-span-3 min-h-[210px]">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#14C3FF]">ASTM LAB TESTED</span>
            <div>
              <div className="text-4xl font-semibold tracking-tight text-white">2,000 lb</div>
              <p className="mt-1 text-xs text-white/80">Total load · 500 lb drop-tested safety arms</p>
            </div>
          </div>

          {/* Bottom Middle Card */}
          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 min-h-[210px]">
            <img
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_8.jpg?width=800"
              alt="3x3 Uprights"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-6 flex flex-col justify-end">
              <h3 className="text-lg font-semibold text-white">3×3&quot; Commercial Uprights</h3>
              <p className="mt-1 text-xs text-white/85">14-gauge steel with 1 in holes on 2 in centers</p>
            </div>
          </div>

          {/* Bottom Right Card */}
          <div className="relative overflow-hidden rounded-[6px] bg-[#040507] md:col-span-4 min-h-[210px]">
            <img
              src="https://merachfit.com/cdn/shop/files/p16-shop-feature_2.jpg?width=800"
              alt="Weight Stack + Plate Load"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-6 flex flex-col justify-end">
              <h3 className="text-lg font-semibold text-white">Up to 365 lb Per Side</h3>
              <p className="mt-1 text-xs text-white/85">Dual 145 lb weight stacks + 220 lb plate load (ELITE)</p>
            </div>
          </div>
        </div>

        {/* ASTM Report Strip */}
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
                '_blank'
              )
            }
            className="bg-white"
          >
            View Test Report
          </Button>
        </div>
      </section>

      {/* PRO vs ELITE Comparison */}
      <section id="p2-compare" className="bg-[#F6F6F6] py-16">
        <div className="mx-auto max-w-[1360px] px-4 md:px-9">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">P16 PRO vs. ELITE</h2>
            <p className="mt-2 text-sm text-[#5F646A]">
              Identical commercial frame and cables — choose plate-loaded or dual built-in weight stacks.
            </p>
          </div>
          <Card surface="white" shadow="none" padded={false} className="overflow-hidden border-[#D9D9D6]">
            <Table columns={compareColumns} dataSource={COMPARE_ROWS} rowKey="id" striped />
          </Card>
        </div>
      </section>

      {/* In the Box */}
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
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-6">
          {BOX_ITEMS.map((item) => (
            <Card
              key={item.name}
              surface="white"
              shadow="none"
              hoverable
              padded={false}
              className="border-[#E5E5EA] p-3"
            >
              <div className="aspect-square overflow-hidden rounded-[4px] bg-[#F6F6F6] p-2">
                <img src={item.img} alt={item.name} className="h-full w-full object-contain" />
              </div>
              <div className="mt-2.5 text-xs font-semibold text-black">{item.name}</div>
              <div className="mt-0.5 text-xs text-[#5F646A] line-through">{item.value}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* Specs & FAQ */}
      <section id="p2-specs" className="bg-[#F6F6F6] py-16">
        <div className="mx-auto max-w-[1360px] px-4 md:px-9">
          <h2 className="mb-8 text-3xl font-semibold tracking-[-0.03em] text-black">Specs &amp; FAQ</h2>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Card surface="white" shadow="none" className="border-[#D9D9D6]">
                <Descriptions title="Technical Specifications" items={SPEC_ITEMS} columns={1} bordered />
              </Card>
            </div>
            <div className="lg:col-span-6">
              <Collapse items={FAQ_ITEMS} defaultActiveKeys={['q1']} accordion />
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card surface="white" shadow="none" hoverable className="border-[#E5E5EA]">
            <Comment
              author="Sarah K."
              rating={5}
              badge={<Tag intent="success" size="sm">Verified</Tag>}
              datetime="P16 ELITE · Texas"
              content="Replaced my rack and cable machine. The 7° path feels natural on incline presses, and switching back is one pull."
            />
          </Card>
          <Card surface="white" shadow="none" hoverable className="border-[#E5E5EA]">
            <Comment
              author="Marcus T."
              rating={5}
              badge={<Tag intent="success" size="sm">Verified</Tag>}
              datetime="P16 PRO · Colorado"
              content="Cable feel is smooth for the price class — no stick on long sets. Loaded 315 on the smith with safety arms set low. Rock solid."
            />
          </Card>
          <Card surface="white" shadow="none" hoverable className="border-[#E5E5EA]">
            <Comment
              author="Jen & Ryan"
              rating={4}
              badge={<Tag intent="success" size="sm">Verified</Tag>}
              datetime="P16 ELITE · Florida"
              content="We train together on opposite stacks — that is the whole reason we upgraded. Super stable footprint."
            />
          </Card>
        </div>
      </section>

      {/* Mammotion Full-Width Edge-to-Edge Bottom Sticky Bar — Solid opaque white + subtle top elevation */}
      <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#D9D9D6] bg-white shadow-[0_-4px_16px_0_rgba(156,164,172,0.18)]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3.5 md:px-9">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-black">{activeVariant.name}</div>
            <div className="hidden text-xs text-[#5F646A] sm:block">
              Estimated arrival date: Dec 08 – Dec 19 · {selectedGiftName} included
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:gap-5">
            <div className="hidden text-right md:block">
              <div className="flex items-center justify-end gap-2">
                <span className="text-lg font-semibold text-black tabular-nums">
                  ${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="rounded-[4px] bg-[#D32F2F] px-2 py-0.5 text-[11px] font-semibold text-white">
                  Save $150
                </span>
              </div>
              <div className="text-[11px] text-[#5F646A]">Tax excluded · Free shipping</div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Button variant="outline" size="md" onClick={() => handleAddToCart('cart')} className="bg-white">
                Add to Cart
              </Button>
              <Button variant="primary" size="md" onClick={() => handleAddToCart('buy')}>
                Buy Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Accessory Learn More Dialog */}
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
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        intent="success"
        title={toast.title}
        description={toast.desc}
      />
    </div>
  );
}
