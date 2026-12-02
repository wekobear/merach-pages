export type VariantKey = 'pro' | 'elite';
export const media = (file: string, width: number) => `https://merachfit.com/cdn/shop/files/${file}?width=${width}`;

interface VariantConfig {
  name: string;
  price: number;
  packages: string;
  shortSpec: string;
  subSpec: string;
  summary: string;
  badge?: string;
}

export const VARIANTS: Record<VariantKey, VariantConfig> = {
  pro: {
    name: 'P16 PRO',
    price: 2299.99,
    packages: '7 packages (PRO)',
    shortSpec: '220 lb/side · Plate-loaded',
    subSpec: 'Bring your own Olympic plates',
    summary: 'Best for lifters who already own plates and want maximum load flexibility.',
  },
  elite: {
    name: 'P16 ELITE',
    price: 2999.99,
    packages: '11 packages (ELITE)',
    shortSpec: 'Dual 145 lb stacks · 365 lb/side',
    subSpec: 'Train out of the box',
    summary: 'Dual built-in weight stacks for instant pin-select changes with zero plates to buy.',
    badge: 'No plates needed',
  },
};

function galleryImage(file: string, alt: string) {
  return { src: media(file, 1000), thumb: media(file, 160), alt };
}

export const GALLERY = [
  galleryImage('P16-BF-price-gurantee_1.png', 'MERACH P16 All-in-one Angled Smith Machine Front View'),
  galleryImage('P16B2-bf-price-gurantee.png', 'MERACH P16 ELITE Dual Weight Stacks'),
  galleryImage('P16-zt-1.jpg', 'MERACH P16 Home Gym Setup'),
  galleryImage('p16-shop-feature_8.jpg', 'MERACH P16 3x3 Commercial Steel Uprights'),
  galleryImage('p16-shop-feature_9.jpg', 'MERACH P16 2:1 Cable Crossover'),
];

export const GIFTS = [
  {
    id: 'plates',
    desc: 'Commercial rubber plates · Worth $249.99',
    name: 'Bumper Plates 100 lb',
    sub: 'Commercial rubber plates, ready for PRO or ELITE.',
    value: '$249.99',
    img: media('P15B-100.png', 120),
  },
  {
    id: 'bench',
    desc: 'Incline, flat & decline · Worth $199.99',
    name: 'Adjustable Weight Bench',
    sub: 'Incline, flat & decline support for Smith and cable presses.',
    value: '$199.99',
    img: media('P14-bench-1.jpg', 120),
  },
] as const;

export type GiftId = (typeof GIFTS)[number]['id'];

function accessory(id: string, name: string, file: string, price: number, options?: { note?: string; originalPrice?: number }) {
  return { id, name, img: media(file, 120), price, ...options };
}

const changePlates = accessory('w2', 'MERACH Change Weight Plates', 'P15B-100.png', 79.99, { note: '1.25–17.5 lb' });
const adjustableBench = accessory('b1', 'FID Adjustable Bench P18 · 1,700 lb', 'P18-ZT_2.jpg', 329.99);
const tiles = accessory('a1', 'Interlocking Rubber Floor Tiles', '1-5_509bb149-721b-4f90-aa85-f73341c633d1.jpg', 89.99);
const walkingPad = accessory('a2', 'Merach UltraWalk W60 Plus', 'w60-mian-pp-0928-3.png', 299.99, {
  originalPrice: 499.99, note: 'Save $200',
});

export const ADDONS = {
  weights: {
    title: 'Weights',
    items: [accessory('w1', 'MERACH Color Bumper Plates — Pair', 'p15-c-260.png', 729.99, { note: '8 weights / colors' }), changePlates],
  },
  bench: {
    title: 'Bench & Lower Body',
    items: [
      adjustableBench,
      accessory('b2', 'Seated Hip Abductor Machine', '2519BL-01_cbec0396-556b-48b4-b64f-950a9b0e9e47.webp', 89.99, {
        originalPrice: 239.99, note: 'Save $150',
      }),
    ],
  },
  acc: { title: 'Gym Accessories', items: [tiles, walkingPad] },
  cardio: {
    title: 'Cardio Companions',
    items: [
      { ...walkingPad, name: 'UltraWalk W60 Plus Walking Pad', note: undefined },
      accessory('c2', 'NovaRow R50 Pro Air Rower', '1_7.png', 474.99, { originalPrice: 759.99 }),
      accessory('c3', 'S29 Eco Self-Powered Bike', 'Frame_1288116241_2.jpg', 379.99, { originalPrice: 639.99 }),
    ],
  },
};

export type AddonCategory = keyof typeof ADDONS;
export const ADDON_CATALOG = [...new Map(Object.values(ADDONS).flatMap(({ items }) => items.map((item) => [item.id, item]))).values()];

export const INLINE_ACCESSORIES = [
  { ...adjustableBench, detail: 'Heavy-duty 1,700 lb rated commercial bench with 7 backrest positions and transport wheels.' },
  { ...tiles, detail: 'High-density shock-absorbing tiles sized for the 38 sq ft P16 footprint.' },
  { ...changePlates, name: 'MERACH Change Weight Plates (1.25–17.5 lb)',
    detail: 'Micro-loading fractional plates for progressive overload on Smith and cable lifts.' },
];

export const BOX_ITEMS = [
  { img: media('p16-box_13.jpg', 200), name: 'Curl bar ×1', value: '$59' },
  { img: media('p16-box_14.jpg', 200), name: 'Straight bar ×1', value: '$69' },
  { img: media('p16-box_15.jpg', 200), name: 'T-bar ×1', value: '$49' },
  { img: media('p16-box_16.jpg', 200), name: 'Triceps rope ×1', value: '$19' },
  { img: media('p16-box_17.jpg', 200), name: 'Ankle strap ×1', value: '$15' },
  { img: media('p16-box_2.jpg', 200), name: 'Cable handles ×2', value: '$39' },
  { img: media('p16-box_8.jpg', 200), name: 'Safety arms pair', value: '$129' },
  { img: media('p16-box_7.jpg', 200), name: 'Sandwich J-hooks', value: '$69' },
  { img: media('p16-box_10.jpg', 200), name: '360° landmine', value: '$79' },
  { img: media('p16-box_11.jpg', 200), name: 'Row footboard', value: '$49' },
  { img: media('p16-box_3.jpg', 200), name: '11-pos leg holder', value: '$59' },
  { img: media('p16-box_12.jpg', 200), name: 'Pegboard + 8 hooks', value: '$89' },
];

export const LOGO = './assets/merach-logo-dark.svg';
