import { useEffect, useRef, useState } from 'react';
import PlanTwoMammotion from './PlanTwoMammotion';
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
  Comment,
  Descriptions,
  Dialog,
  Image,
  Link,
  Price,
  Progress,
  Rate,
  Table,
  Tabs,
  Tag,
  Toast,
} from '@/components/merach-ui';
import type {
  MerachCollapseItem,
  MerachDescriptionItem,
  MerachTabItem,
  MerachTableColumn,
} from '@/components/merach-ui';

type VariantKey = 'pro' | 'elite';
type AddonCategory = 'weights' | 'bench' | 'acc' | 'cardio';

interface VariantConfig {
  name: string;
  price: number;
  earlyBirdPrice: number;
  monthly: string;
  packages: string;
  shortSpec: string;
  subSpec: string;
  summary: string;
  badge?: string;
}

const VARIANTS: Record<VariantKey, VariantConfig> = {
  pro: {
    name: 'P16 PRO',
    price: 2299.99,
    earlyBirdPrice: 2149.99,
    monthly: '$575.00',
    packages: '7 packages (PRO)',
    shortSpec: '220 lb/side · Plate-loaded',
    subSpec: 'Bring your own Olympic plates',
    summary: 'Best for lifters who already own plates and want maximum load flexibility.',
  },
  elite: {
    name: 'P16 ELITE',
    price: 2999.99,
    earlyBirdPrice: 2849.99,
    monthly: '$750.00',
    packages: '11 packages (ELITE)',
    shortSpec: 'Dual 145 lb stacks · 365 lb/side',
    subSpec: 'Train out of the box',
    summary: 'Dual built-in weight stacks for instant pin-select changes with zero plates to buy.',
    badge: 'No plates needed',
  },
};

const GALLERY_IMAGES = [
  {
    src: 'https://merachfit.com/cdn/shop/files/P16-BF-price-gurantee_1.png?width=1000',
    thumb: 'https://merachfit.com/cdn/shop/files/P16-BF-price-gurantee_1.png?width=160',
    alt: 'MERACH P16 All-in-one Angled Smith Machine Front View',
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
];

const GIFTS = [
  {
    id: 'plates',
    name: 'Bumper Plates 100 lb',
    sub: 'Commercial rubber plates, ready for PRO or ELITE.',
    value: '$249.99',
    img: 'https://merachfit.com/cdn/shop/files/P15B-100.png?width=120',
  },
  {
    id: 'bench',
    name: 'Adjustable Weight Bench',
    sub: 'Incline, flat & decline support for Smith and cable presses.',
    value: '$199.99',
    img: 'https://merachfit.com/cdn/shop/files/P14-bench-1.jpg?width=120',
  },
];

const ADDONS: Record<
  AddonCategory,
  {
    title: string;
    items: Array<{
      id: string;
      img: string;
      name: string;
      price: number;
      originalPrice?: number;
      note?: string;
    }>;
  }
> = {
  weights: {
    title: 'Weights',
    items: [
      {
        id: 'w1',
        img: 'https://merachfit.com/cdn/shop/files/p15-c-260.png?width=120',
        name: 'MERACH Color Bumper Plates — Pair',
        price: 729.99,
        note: '8 weights / colors',
      },
      {
        id: 'w2',
        img: 'https://merachfit.com/cdn/shop/files/P15B-100.png?width=120',
        name: 'MERACH Change Weight Plates',
        price: 79.99,
        note: '1.25–17.5 lb',
      },
    ],
  },
  bench: {
    title: 'Bench & Lower Body',
    items: [
      {
        id: 'b1',
        img: 'https://merachfit.com/cdn/shop/files/P18-ZT_2.jpg?width=120',
        name: 'FID Adjustable Bench P18 · 1,700 lb',
        price: 329.99,
      },
      {
        id: 'b2',
        img: 'https://merachfit.com/cdn/shop/files/2519BL-01_cbec0396-556b-48b4-b64f-950a9b0e9e47.webp?width=120',
        name: 'Seated Hip Abductor Machine',
        price: 89.99,
        originalPrice: 239.99,
        note: 'Save $150',
      },
    ],
  },
  acc: {
    title: 'Gym Accessories',
    items: [
      {
        id: 'a1',
        img: 'https://merachfit.com/cdn/shop/files/1-5_509bb149-721b-4f90-aa85-f73341c633d1.jpg?width=120',
        name: 'Interlocking Rubber Floor Tiles',
        price: 89.99,
      },
      {
        id: 'a2',
        img: 'https://merachfit.com/cdn/shop/files/w60-mian-pp-0928-3.png?width=120',
        name: 'Merach UltraWalk W60 Plus',
        price: 299.99,
        originalPrice: 499.99,
        note: 'Save $200',
      },
    ],
  },
  cardio: {
    title: 'Cardio Companions',
    items: [
      {
        id: 'c1',
        img: 'https://merachfit.com/cdn/shop/files/w60-mian-pp-0928-3.png?width=120',
        name: 'UltraWalk W60 Plus Walking Pad',
        price: 299.99,
        originalPrice: 499.99,
      },
      {
        id: 'c2',
        img: 'https://merachfit.com/cdn/shop/files/1_7.png?width=120',
        name: 'NovaRow R50 Pro Air Rower',
        price: 474.99,
        originalPrice: 759.99,
      },
      {
        id: 'c3',
        img: 'https://merachfit.com/cdn/shop/files/Frame_1288116241_2.jpg?width=120',
        name: 'S29 Eco Self-Powered Bike',
        price: 379.99,
        originalPrice: 639.99,
      },
    ],
  },
};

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
  { id: '6', feature: 'Best for', pro: 'Lifters who already own plates; budget flexibility', elite: 'Complete home gym — families & zero-setup buyers' },
  { id: '7', feature: 'Early-Bird price', pro: '$2,149.99 (reg. $2,299.99)', elite: '$2,849.99* (reg. $2,999.99)' },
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
  { key: 'usr', label: 'Max user weight', value: '330 lb (150 kg)' },
  { key: 'pkg', label: 'Packages', value: '7 (PRO) · 11 (ELITE)' },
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
    content:
      'Same commercial 3×3" frame, 7°/vertical Smith machine, and 2:1 cables. PRO is plate-loaded (220 lb/side). ELITE adds dual 145 lb weight stacks for 365 lb/side.',
  },
  {
    key: 'q3',
    title: 'Will third-party rack attachments fit?',
    content:
      'Most will — 1 in holes on 2 in centers, the common commercial pattern for J-cups, dip bars, and rack attachments.',
  },
  {
    key: 'q4',
    title: 'How long does delivery take, and how does it ship?',
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      'Free curbside delivery. PRO ships in 7 boxes, ELITE in 11 — boxes may arrive on different days. Typical delivery: 2–3 weeks after ordering.',
  },
  {
    key: 'q5',
    title: 'How hard is assembly?',
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      'Two people, roughly 3–5 hours with the included tools and manual. You can also book white-glove assembly service at checkout.',
  },
  {
    key: 'q6',
    title: "What's your return policy on a machine this size?",
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      '30-day money-back guarantee. We arrange freight pick-up so you do not need to re-pack all 7–11 boxes.',
  },
  {
    key: 'q7',
    title: 'Do I need to bolt it to the floor?',
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      'No — the P16 is free-standing and stable on flat floors. Interlocking rubber floor tiles (optional add-on) protect flooring and reduce noise.',
  },
  {
    key: 'q8',
    title: 'What warranty comes with the P16?',
    content:
      'Lifetime frame coverage; pulleys, cables, and the Smith carriage are covered for 2 years. Extended AIG protection is available.',
  },
];

export default function App() {
  const [plan, setPlan] = useState<'plan1' | 'plan2'>('plan2');
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [giftId, setGiftId] = useState<string>('plates');
  const [imgIndex, setImgIndex] = useState<number>(0);
  const [mediaTab, setMediaTab] = useState<string>('product');
  const [featureTab, setFeatureTab] = useState<string>('tilt');
  const [protection, setProtection] = useState<string>('2yr');
  const [addonCat, setAddonCat] = useState<AddonCategory | null>(null);
  const [addedAddons, setAddedAddons] = useState<Record<string, boolean>>({});
  const [cartCount, setCartCount] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ full: string; alt: string } | null>(null);
  const [showSticky, setShowSticky] = useState<boolean>(false);
  const atcRef = useRef<HTMLDivElement | null>(null);
  const [toast, setToast] = useState<{ open: boolean; title: string; desc?: string }>({
    open: false,
    title: '',
  });

  const activeVariant = VARIANTS[variant];

  useEffect(() => {
    const onScroll = () => {
      if (!atcRef.current) return;
      const rect = atcRef.current.getBoundingClientRect();
      setShowSticky(rect.bottom < 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const triggerToast = (title: string, desc?: string) => {
    setToast({ open: true, title, desc });
  };

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('P16-150OFF').catch(() => {});
    }
    setCopied(true);
    triggerToast('Code P16-150OFF copied', 'Apply at checkout for an extra $150 off.');
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleAddToCart = () => {
    setCartCount((c) => c + 1);
    const giftName = GIFTS.find((g) => g.id === giftId)?.name ?? 'Free Gift';
    triggerToast(`${activeVariant.name} added to cart`, `Includes ${giftName} · Free curbside delivery`);
  };

  const mediaTabs: MerachTabItem[] = [
    { key: 'product', label: 'Product' },
    { key: 'details', label: 'Details' },
    { key: 'video', label: 'Video' },
    { key: 'ar', label: '3D / AR' },
  ];

  const featureTabs: MerachTabItem[] = [
    { key: 'tilt', label: 'Quick-Tilt in a Single Pull' },
    { key: 'muscle', label: 'Targeted Muscle Engagement' },
    { key: 'smooth', label: 'Smooth & Natural Movement' },
    { key: 'free', label: 'Free Weight — No Angle' },
  ];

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
                      ? 'border-[#0077A8] bg-[#14C3FF]/[0.06] text-[#0077A8]'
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
            <Link href="#specs" variant="brand" className="text-xs">
              View coverage
            </Link>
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

  const compareColumns: Array<MerachTableColumn<CompareRow>> = [
    {
      key: 'feature',
      title: 'Specification',
      dataIndex: 'feature',
      width: '26%',
      render: (val) => <span className="font-medium text-[#5F646A]">{String(val)}</span>,
    },
    {
      key: 'pro',
      title: 'P16 PRO',
      dataIndex: 'pro',
      width: '35%',
      render: (val) => <span className="text-[#18181B]">{String(val)}</span>,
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
      width: '39%',
      render: (val) => <span className="font-medium text-black">{String(val)}</span>,
    },
  ];

  const planSwitcher = (
    <div
      role="group"
      aria-label="Design plan switcher"
      className="inline-flex items-center rounded-[4px] border border-[#D9D9D6] bg-[#F6F6F6] p-0.5 text-xs font-medium"
    >
      <button
        type="button"
        onClick={() => {
          setPlan('plan1');
          window.scrollTo({ top: 0 });
        }}
        className={`cursor-pointer rounded-[4px] px-2.5 py-1 transition-colors ${
          plan === 'plan1'
            ? 'bg-black font-semibold text-white'
            : 'text-[#5F646A] hover:text-black'
        }`}
      >
        方案 1
      </button>
      <button
        type="button"
        onClick={() => {
          setPlan('plan2');
          window.scrollTo({ top: 0 });
        }}
        className={`cursor-pointer rounded-[4px] px-2.5 py-1 transition-colors ${
          plan === 'plan2'
            ? 'bg-black font-semibold text-white'
            : 'text-[#5F646A] hover:text-black'
        }`}
      >
        方案 2
      </button>
    </div>
  );

  if (plan === 'plan2') {
    return <PlanTwoMammotion planSwitcher={planSwitcher} />;
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#18181B] pb-28">
      {/* Announcement Bar — Official Studio Dark + Star River Blue Accent */}
      <div className="bg-[#040507] px-4 py-2.5 text-center text-[13px] text-white">
        <span>
          P16 Early Bird: <strong className="font-semibold text-white">$150 off with code below</strong> + Free Gift
          (worth up to $249.99)
        </span>
        <span className="mx-2.5 text-white/35">|</span>
        <span>
          3-Month Price Guarantee —{' '}
          <a href="#specs" className="text-[#14C3FF] underline underline-offset-4 hover:opacity-80">
            See terms
          </a>
        </span>
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#D9D9D6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1360px] grid-cols-2 items-center gap-4 px-4 md:grid-cols-3 md:px-9">
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#18181B] md:flex">
            <a href="#buy" className="text-[#B93812] hover:opacity-75">
              Black Friday
            </a>
            <a href="#compare" className="hover:text-[#0077A8]">
              Strength
            </a>
            <a href="#box" className="hover:text-[#0077A8]">
              Cardio
            </a>
            <a href="#reviews" className="hover:text-[#0077A8]">
              Explore
            </a>
          </nav>

          <a
            href="#top"
            aria-label="MERACH"
            className="inline-flex items-center justify-self-start md:justify-self-center"
          >
            <img
              src="./assets/merach-logo-dark.svg"
              alt="MERACH"
              width={97}
              height={20}
              className="block h-[22px] w-auto"
            />
          </a>

          <div className="flex items-center justify-end gap-3 sm:gap-4 text-sm text-[#5F646A]">
            <button
              type="button"
              onClick={() => triggerToast('Cart summary', `${cartCount} item(s) currently in your cart.`)}
              className="hidden cursor-pointer font-medium text-[#18181B] hover:text-[#0077A8] sm:inline"
            >
              Cart ({cartCount})
            </button>
            {planSwitcher}
          </div>
        </div>
      </header>

      {/* Main Content */}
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

        {/* Hero / Buy Box Grid */}
        <section id="buy" className="grid grid-cols-1 items-start gap-8 pb-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Gallery (7 cols) */}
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
                  src={GALLERY_IMAGES[imgIndex].src}
                  alt={GALLERY_IMAGES[imgIndex].alt}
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

            {/* Thumbnails */}
            <div className="mt-3 flex flex-wrap gap-2.5">
              {GALLERY_IMAGES.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setImgIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`h-16 w-20 cursor-pointer overflow-hidden rounded-[6px] border bg-white p-1 transition-colors ${
                    imgIndex === i ? 'border-2 border-[#0077A8]' : 'border-[#D9D9D6] hover:border-[#0077A8]'
                  }`}
                >
                  <img src={img.thumb} alt={img.alt} className="h-full w-full object-contain" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setImgIndex((prev) => (prev + 1) % GALLERY_IMAGES.length)}
                className="flex h-16 w-20 cursor-pointer items-center justify-center rounded-[6px] border border-[#D9D9D6] bg-white text-xs font-semibold text-[#5F646A] hover:border-black hover:text-black"
              >
                +19
              </button>
            </div>

            <div className="mt-4 border-b border-[#D9D9D6] pb-4">
              <h3 className="text-base font-semibold tracking-tight text-black">
                MERACH P16 All-in-one Strength System
              </h3>
              <p className="mt-1 text-sm text-[#5F646A]">
                Free-weight feel with 7° + vertical Smith backup in 38 sq ft.
              </p>
            </div>
          </div>

          {/* Right Buy Box (5 cols) — Clear 3-Tier Visual Hierarchy & Generous Vertical Rhythm */}
          <div className="lg:col-span-5">
            {/* TIER 1 · Identity & Price Anchor */}
            <div className="border-b border-[#D9D9D6] pb-8">
              <div className="mb-2.5 text-xs font-semibold tracking-[0.08em] uppercase text-[#D32F2F]">
                NEW RELEASE
              </div>

              <h1 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-black sm:text-[40px]">
                MERACH P16 Angled Smith Machine
              </h1>

              {/* Single-line Rating & Authority */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#5F646A]">
                <Rate value={4.9} allowHalf readOnly size="sm" ariaLabel="4.9 out of 5 stars" />
                <span className="font-semibold text-black">4.9</span>
                <span>
                  (<Link href="#reviews" variant="default" className="text-xs">1.2k+ reviews</Link>)
                </span>
                <span className="text-[#D9D9D6]">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#066A50]">
                  <Check className="h-3.5 w-3.5" />
                  ASTM Lab Tested
                </span>
              </div>

              {/* Hero Price Anchor */}
              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Price price={activeVariant.price} symbol="$" size="xl" tone="default" />
                  <span className="rounded-[4px] bg-[#B93812]/10 px-2.5 py-1 text-xs font-semibold text-[#B93812]">
                    Save $150 with code
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#5F646A]">
                  or 4 × <strong className="font-medium text-black">{activeVariant.monthly}</strong>/mo interest-free
                  <span className="mx-1.5 text-[#D9D9D6]">|</span>
                  <Link href="#specs" variant="brand" className="text-xs">
                    HSA/FSA eligible
                  </Link>
                </p>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#5F646A]">
                Free-weight feel. Machine backup. A complete 3×3 commercial home gym in 38 square feet.
              </p>

              {/* Quiet Key Specs Strip */}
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

            {/* TIER 2 · Step 01 — Model Selection */}
            <div className="pt-9">
              <div className="mb-3.5 flex items-baseline justify-between">
                <div className="text-xs font-semibold tracking-[0.08em] uppercase text-black">
                  <span className="mr-1.5 text-[#0077A8]">01</span>
                  SELECT MODEL
                </div>
                <Link href="#compare" variant="brand" className="text-xs">
                  Compare PRO vs ELITE
                </Link>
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
                            <span className="rounded-[4px] bg-[#14C3FF]/15 px-2 py-0.5 text-[11px] font-semibold text-[#0077A8]">
                              {cfg.badge}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-[#5F646A]">
                          {cfg.shortSpec} · {cfg.subSpec}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-sm font-semibold text-black tabular-nums">
                          ${cfg.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          {key === 'elite' ? '*' : ''}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#5F646A]">{cfg.monthly}/mo</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#5F646A]">
                <strong className="font-medium text-black">{activeVariant.name}:</strong> {activeVariant.summary}
              </p>
            </div>

            {/* TIER 2 · Step 02 — Free Early-Bird Gift */}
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
                      <img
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

            {/* TIER 1 · Primary Action Zone (Promo Code + Dominant Black CTA) */}
            <div className="pt-9">
              {/* Compact Single-Row Promo Bar (Outline Copy button so it never competes with primary CTA) */}
              <div className="rounded-[6px] border border-[#D9D9D6] bg-white px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-[0.04em] uppercase text-[#B93812]">
                      Extra $150 Off Code
                    </div>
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

              {/* Sole Solid Black Primary CTA */}
              <div ref={atcRef} className="mt-5 space-y-3">
                <Button variant="primary" size="lg" block onClick={handleAddToCart} className="h-[52px] text-[15px]">
                  Add to cart — ${activeVariant.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </Button>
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

              {/* Quiet Delivery ETA Line */}
              <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#5F646A]">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-black" />
                <span>
                  Free curbside delivery · <strong className="font-medium text-black">{activeVariant.packages}</strong>{' '}
                  · <strong className="font-medium text-black">Est. Dec 8–19</strong> · Optional white-glove assembly at
                  checkout.
                </span>
              </div>
            </div>

            {/* TIER 3 · Supporting Info (Clearly Separated Below Core Purchase Flow) */}
            <div className="mt-10 border-t border-[#D9D9D6] pt-8">
              {/* 4-column Quiet Trust Strip */}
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

              {/* Build Your Home Gym Add-on Triggers */}
              <div className="border-t border-[#D9D9D6] pt-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.08em] uppercase text-[#5F646A]">
                    BUILD YOUR HOME GYM
                  </span>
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
                      shadow="none"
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

              {/* Service & Protection Collapse */}
              <div className="mt-7">
                <Collapse items={serviceCollapseItems} accordion />
              </div>
            </div>
          </div>
        </section>

        {/* Studio Dark Feature Showcase (#040507 Official Studio Dark) */}
        <section className="py-6">
          <div className="overflow-hidden rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16">
            <div className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14C3FF]">
              UNDER THE HOOD · ANGLE SMITH
            </div>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
              Two bar paths. One pull. 2,000-pound strong.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#D4D4D8]">
              The 7° rail follows the natural horizontal travel of rows, incline presses and split squats — switch
              between vertical and angled in seconds, without tools.
            </p>

            {/* Dark Feature Tabs */}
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
                        ? 'border-[#14C3FF] bg-[#14C3FF] text-black font-semibold'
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
                <img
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

            {/* Key Stats Divider */}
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

            {/* Drop-Test Video Cards */}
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

            {/* ASTM Lab Test Banner */}
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[6px] border border-white/15 bg-[#111111] px-6 py-5">
              <FileText className="h-5 w-5 shrink-0 text-[#14C3FF]" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-white">Independently tested to ASTM standards</div>
                <div className="mt-0.5 text-xs text-[#D4D4D8]">
                  Full laboratory test report available — strength, safety &amp; durability verified
                </div>
              </div>
              <Button
                variant="white"
                size="sm"
                onClick={() =>
                  window.open(
                    'https://cdn.shopify.com/s/files/1/0507/1611/5119/files/MR-P16_ASTM.pdf?v=1793359052',
                    '_blank'
                  )
                }
              >
                View Test Report
              </Button>
            </div>
          </div>
        </section>

        {/* PRO vs ELITE Comparison Table using Merach <Table /> */}
        <section id="compare" className="py-16">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">
              WHICH P16 IS YOURS
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">
              P16 PRO vs. ELITE
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F646A]">
              Same commercial 3×3" frame, angled Smith rail, and 2:1 crossover. Choose plate-loaded flexibility or dual
              built-in weight stacks.
            </p>
          </div>

          <Card surface="white" shadow="none" padded={false} className="mt-10 overflow-hidden border-[#D9D9D6]">
            <Table columns={compareColumns} dataSource={COMPARE_ROWS} rowKey="id" striped />
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#D9D9D6] bg-[#F9F8F5] px-6 py-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setVariant('pro');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Choose PRO
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setVariant('elite');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Choose ELITE
              </Button>
            </div>
          </Card>
          <p className="mt-3 text-center text-xs text-[#5F646A]">
            * ELITE illustrative price; subject to live store variant pricing · Free gift applies to both models.
          </p>
        </section>

        {/* Engineered Details Grid */}
        <section className="py-4">
          <div className="rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16">
            <div className="text-xs font-semibold tracking-[0.14em] uppercase text-[#14C3FF]">
              ENGINEERED DETAILS
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              Every detail. Built to perform.
            </h2>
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
                  <img src={d.img} alt={d.title} className="aspect-[4/3] w-full object-cover" />
                  <div className="p-5">
                    <h3 className="text-base font-semibold text-white">{d.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8]">{d.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* In the Box Value Stack */}
        <section id="box" className="py-16">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">WHAT YOU GET</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">
              Your strength journey, fully equipped.
            </h2>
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

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-6">
            {BOX_ITEMS.map((item) => (
              <Card
                key={item.name}
                surface="white"
                shadow="none"
                hoverable
                padded={false}
                className="border-[#D9D9D6] p-3"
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

        {/* Reviews Section — Neutral Gray + White Merach <Comment /> Cards */}
        <section id="reviews" className="border-t border-[#D9D9D6] py-16">
          <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">REVIEWS</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">
            The lifters have spoken.
          </h2>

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
                <Link href="#reviews" variant="brand">
                  Read all reviews
                </Link>
              </div>
            </Card>

            <Card surface="white" shadow="none" className="border-[#D9D9D6] lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-black">Photos from early P16 owners</span>
                  <span className="text-xs text-[#5F646A]">(6)</span>
                </div>
                <Link href="#reviews" variant="brand" className="text-xs">
                  See all photos
                </Link>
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
                    <img
                      src={photo.thumb}
                      alt={photo.alt}
                      className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card surface="white" shadow="none" hoverable className="border-[#D9D9D6]">
              <Comment
                author="Sarah K."
                rating={5}
                badge={
                  <Tag intent="success" size="sm">
                    Verified
                  </Tag>
                }
                datetime="P16 ELITE · Texas"
                content="Replaced my rack and cable machine. The 7° path feels natural on incline presses, and switching back is one pull. Assembly took my husband and me about 4 hours."
              />
            </Card>
            <Card surface="white" shadow="none" hoverable className="border-[#D9D9D6]">
              <Comment
                author="Marcus T."
                rating={5}
                badge={
                  <Tag intent="success" size="sm">
                    Verified
                  </Tag>
                }
                datetime="P16 PRO · Colorado"
                content="Cable feel is smooth for the price class — no stick on long sets. I loaded 315 on the smith with the safety arms set low. Rock solid."
              />
            </Card>
            <Card surface="white" shadow="none" hoverable className="border-[#D9D9D6]">
              <Comment
                author="Jen & Ryan"
                rating={4}
                badge={
                  <Tag intent="success" size="sm">
                    Verified
                  </Tag>
                }
                datetime="P16 ELITE · Florida"
                content="We train together on opposite stacks — that is the whole reason we upgraded. Wish I had booked the assembly service though, 11 boxes is a lot."
              />
            </Card>
          </div>
        </section>

        {/* Specs & FAQ using Merach <Descriptions /> + <Collapse /> */}
        <section id="specs" className="border-t border-[#D9D9D6] py-16">
          <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0077A8]">
            KNOW BEFORE YOU LIFT
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">
            Specs &amp; Answers
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Card surface="white" shadow="none" className="border-[#D9D9D6]">
                <Descriptions title="Technical Specifications" items={SPEC_ITEMS} columns={1} bordered />
              </Card>
            </div>
            <div className="lg:col-span-6">
              <Collapse items={FAQ_ITEMS} defaultActiveKeys={['q1']} accordion />
            </div>
          </div>
        </section>

        {/* Final Studio Dark CTA */}
        <section className="pb-10">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[6px] bg-[#040507] px-6 py-12 text-white md:px-14 md:py-16 lg:grid-cols-12">
            <figure className="lg:col-span-6">
              <img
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
                <strong className="font-semibold text-white">
                  ${activeVariant.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </strong>{' '}
                · extra $150 off with code · free gift (worth up to $249.99) · 3-month price guarantee
              </p>
              <div className="mt-7">
                <Button variant="white" size="lg" onClick={handleAddToCart}>
                  Add to cart
                </Button>
              </div>
              <div className="mt-4 text-xs text-[#D4D4D8]">
                Free shipping · 30-day returns · Lifetime frame warranty · 0% APR available
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Highlight Sticky Bar — Solid opaque white + official shadow="always" */}
      <div
        className={`fixed bottom-5 left-1/2 z-40 w-[min(760px,calc(100vw-24px))] -translate-x-1/2 transition-all duration-300 ${
          showSticky ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0'
        }`}
      >
        <Card
          surface="white"
          shadow="always"
          padded={false}
          className="border-[#D9D9D6] bg-white px-5 py-3.5"
        >
          <div className="flex items-center gap-4">
            <img
              src={GALLERY_IMAGES[0].thumb}
              alt="MERACH P16"
              className="hidden h-12 w-12 shrink-0 rounded-[4px] bg-[#F6F6F6] object-contain p-1 sm:block"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-black">
                MERACH {activeVariant.name} · ${activeVariant.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="truncate text-xs text-[#5F646A]">
                Code −$150 · Free gift included · Est. Dec 8–19
              </div>
            </div>
            <Button variant="primary" size="md" onClick={handleAddToCart} className="shrink-0">
              Add to cart
            </Button>
          </div>
        </Card>
      </div>

      {/* Add-ons Dialog (16px radius, 4px backdrop blur from Merach <Dialog />) */}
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
                  <img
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
                        setCartCount((c) => c + 1);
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

      {/* Owner Photo Lightbox Dialog */}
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

      {/* Toast Feedback (200px pill radius from Merach <Toast />) */}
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
