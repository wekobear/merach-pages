export type VariantKey = 'pro' | 'elite';
export const media = (file: string, width: number) => `https://merachfit.com/cdn/shop/files/${file}?width=${width}`;

interface VariantConfig {
  name: string;
  shopifyId: string;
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
    shopifyId: '50711497015471',
    price: 2299.99,
    packages: '7 packages',
    shortSpec: '220 lb/side · Plate-loaded',
    subSpec: 'Bring your own Olympic plates',
    summary: 'Best for lifters who already own plates and want maximum load flexibility.',
  },
  elite: {
    name: 'P16 ELITE',
    shopifyId: '50711497048239',
    price: 2899.99,
    packages: '11 packages',
    shortSpec: 'Dual 145 lb stacks · 365 lb/side',
    subSpec: 'Train out of the box',
    summary: 'Dual built-in weight stacks for instant pin-select changes with zero plates to buy.',
    badge: 'No plates needed',
  },
};

function galleryImage(file: string, alt: string) {
  return { src: media(file, 1000), thumb: media(file, 160), alt };
}

export const PRODUCT_GALLERY = [
  { src: './assets/p16-pro.webp', thumb: './assets/p16-pro.webp', alt: 'MERACH P16 PRO' },
  { src: './assets/p16-elite.webp', thumb: './assets/p16-elite.webp', alt: 'MERACH P16 ELITE with dual 145 lb weight stacks' },
  { src: './assets/p16-christmas-gifts.webp', thumb: './assets/p16-christmas-gifts.webp', alt: 'P16 Christmas gifts: hip abduction seat and barbell collars' },
  galleryImage('P16-zt-1.jpg', 'Equipment included with the P16'),
];

export const DETAIL_GALLERY = [
  galleryImage("p16-detail_7.jpg", "MERACH P16 equipment detail · 1"),
  galleryImage("p16-detail_13.jpg", "MERACH P16 equipment detail · 2"),
  galleryImage("p16-detail_1.jpg", "MERACH P16 equipment detail · 3"),
  galleryImage("p16-detail_3.jpg", "MERACH P16 equipment detail · 4"),
  galleryImage("P16-lifestyle_8.jpg", "Training with the MERACH P16 · 5"),
  galleryImage("P16-lifestyle_1.jpg", "Training with the MERACH P16 · 6"),
  galleryImage("P16-lifestyle_5.jpg", "Training with the MERACH P16 · 7"),
  galleryImage("p16-detail_2.jpg", "MERACH P16 equipment detail · 8"),
  galleryImage("p16-detail_6.jpg", "MERACH P16 equipment detail · 9"),
  galleryImage("p16-detail_4.jpg", "MERACH P16 equipment detail · 10"),
  galleryImage("p16-detail_8.jpg", "MERACH P16 equipment detail · 11"),
  galleryImage("p16-detail_5.jpg", "MERACH P16 equipment detail · 12"),
  galleryImage("p16-detail_9.jpg", "MERACH P16 equipment detail · 13"),
  galleryImage("p16-detail_10.jpg", "MERACH P16 equipment detail · 14"),
  galleryImage("p16-detail_11.jpg", "MERACH P16 equipment detail · 15"),
  galleryImage("p16-detail_12.jpg", "MERACH P16 equipment detail · 16"),
  galleryImage("p16-detail_14.jpg", "MERACH P16 equipment detail · 17"),
  galleryImage("P16-lifestyle_3.jpg", "Training with the MERACH P16 · 18"),
  galleryImage("P16-lifestyle_6.jpg", "Training with the MERACH P16 · 19"),
  galleryImage("P16-lifestyle_2.jpg", "Training with the MERACH P16 · 20"),
];
export const GALLERY = [...PRODUCT_GALLERY, ...DETAIL_GALLERY];

export const GIFTS = [
  { id: 'seat', name: 'Hip abduction seat', value: '$89.99', desc: 'Included with the P16', sub: 'Hip abduction seat' },
  { id: 'collars', name: 'Barbell collars', value: '$39.99', desc: 'Included with the P16', sub: 'Barbell collars' },
] as const;

export type Gift = (typeof GIFTS)[number];

export interface AccessoryOption {
  id: string;
  img: string;
  price: number;
  note?: string;
}

export interface Accessory extends AccessoryOption {
  name: string;
  originalPrice?: number;
  optionLabel?: string;
  alternatives?: AccessoryOption[];
  detail: string;
}

const bench: Accessory = {
  id: "50794492887215", name: "FID Adjustable Weight Bench P18",
  img: media("P18-ZT_2.jpg", 240), price: 329.99,
  note: "1,700 lb capacity",
  detail: "The P18 supports flat, incline and decline training. Its adjustable headrest has five positions.",
};
const bumpers: Accessory = {
  id: "50803502842031", name: "Color Bumper Plates- Pair",
  img: media("p15-c-260.png", 240), price: 729.99,
  note: "Multicolor / 260 lb",
  optionLabel: "Color / weight",
  alternatives: [
    { id: "50803502809263", note: "Multicolor / 100 lb", price: 299.99, img: media("P15-C-100.png", 240) },
    { id: "50803502645423", note: "Multicolor / 10 lb Grey", price: 79.99, img: media("P15-color-plates_3.jpg", 240) },
    { id: "50803502678191", note: "Multicolor / 15 lb Yellow", price: 109.99, img: media("P15-color-plates_4.jpg", 240) },
    { id: "50803502710959", note: "Multicolor / 25 lb Green", price: 169.99, img: media("P15-color-plates_5.jpg", 240) },
    { id: "50803502743727", note: "Multicolor / 35 lb Orange", price: 219.99, img: media("P15-color-plates_6.jpg", 240) },
    { id: "50803502776495", note: "Multicolor / 45 lb Blue", price: 269.99, img: media("P15-color-plates_7.jpg", 240) },
    { id: "50803503071407", note: "Black / 260 lb", price: 629.99, img: media("P15B-260_2.png", 240) },
    { id: "50803503038639", note: "Black / 100 lb", price: 249.99, img: media("P15B-100.png", 240) },
    { id: "50803502874799", note: "Black / 10 lb Grey", price: 59.99, img: media("p15-zt_4.jpg", 240) },
    { id: "50803502907567", note: "Black / 15 lb Yellow", price: 89.99, img: media("p15-zt_5.jpg", 240) },
    { id: "50803502940335", note: "Black / 25 lb Green", price: 149.99, img: media("p15-zt_6.jpg", 240) },
    { id: "50803502973103", note: "Black / 35 lb Orange", price: 199.99, img: media("p15-zt_7.jpg", 240) },
    { id: "50803503005871", note: "Black / 45 lb Blue", price: 249.99, img: media("p15-zt_2.jpg", 240) },
  ],
  detail: "Bumper plates for Olympic bars.",
};
const tiles: Accessory = {
  id: "50811797799087", name: "Interlocking Rubber Gym Floor Tiles",
  img: media("1-5_509bb149-721b-4f90-aa85-f73341c633d1.jpg", 240), price: 99.99,
  note: "6 interlocking tiles",
  optionLabel: "Set",
  alternatives: [
    { id: "50811797831855", note: "6 edge ramps + 1 corner", price: 79.99, img: media("2603.png", 240) },
  ],
  detail: "Six interlocking tiles cover approximately 16 sq ft. Matching edge ramps are available separately.",
};
const barbell: Accessory = {
  id: "50802837520559", name: "Performance Olympic Barbell – 20KG, 1,000 LB Capacity",
  img: media("p17ms1.jpg", 240), price: 149.99,
  note: "20 kg · 1,000 lb capacity",
  detail: "A 20 kg Olympic bar with a 1,000 lb static load rating, diamond knurling and needle bearings.",
};
const walkingPad: Accessory = {
  id: "46968350310575", name: "MERACH UltraWalk W60 Plus",
  img: media("T27S2A.jpg", 240), price: 349.99, originalPrice: 499.99,
  note: "Silver",
  optionLabel: "Color",
  alternatives: [
    { id: "46968350277807", note: "Grey", price: 349.99, img: media("T27B2A.jpg", 240) },
  ],
  detail: "MERACH UltraWalk W60 Plus walking pad.",
};
const rower: Accessory = {
  id: "44061212115119", name: "NovaRow R50 Pro Air Rower with Upgraded Backlit Monitor",
  img: media("1_7.png", 240), price: 559.99, originalPrice: 759.99,
  note: "Backlit monitor",
  detail: "An air rower with local workout storage and a backlit LCD monitor.",
};
const bike: Accessory = {
  id: "45777037197487", name: "S29 Eco Self-Powered & Auto-Resistance Exercise Bike",
  img: media("Frame_1288116241_2.jpg", 240), price: 399.99, originalPrice: 639.99,
  note: "Self-powered",
  detail: "An exercise bike with self-powered operation and automatic resistance.",
};

export function accessoryOption(item: Accessory, skuId = item.id): AccessoryOption {
  return item.alternatives?.find(option => option.id === skuId) ?? item;
}

export const ADDONS = {
  weights: { title: 'Barbell & weights', items: [bumpers, barbell] },
  bench: { title: 'Benches', items: [bench] },
  acc: { title: 'Flooring', items: [tiles] },
  cardio: { title: 'Cardio', items: [walkingPad, rower, bike] },
};

export type AddonCategory = keyof typeof ADDONS;
export const PACKAGE_GROUPS = [
  { key: 'gym', name: 'Complete your homegym', summary: 'Bench, plates, flooring and barbell', items: [bench, bumpers, tiles, barbell] },
  { key: 'cardio', name: 'Cardio', summary: 'Walking pad, air rower and exercise bike', items: ADDONS.cardio.items },
];
export const ADDON_CATALOG = PACKAGE_GROUPS.flatMap(({ items }) => items);

export const BOX_ITEMS = [
  { img: media("p16-box_13.jpg", 200), name: "Curl bar × 1", value: "Included" },
  { img: media("p16-box_14.jpg", 200), name: "Straight bar × 1", value: "Included" },
  { img: media("p16-box_15.jpg", 200), name: "T-bar × 1", value: "Included" },
  { img: media("p16-box_16.jpg", 200), name: "Triceps rope × 1", value: "Included" },
  { img: media("p16-box_17.jpg", 200), name: "Ankle strap × 1", value: "Included" },
  { img: media("p16-box_18.jpg", 200), name: "Extension strap × 1", value: "Included" },
  { img: media("p16-box_2.jpg", 200), name: "Cable handles × 2", value: "Included" },
  { img: media("p16-box_8.jpg", 200), name: "Safety arms 1 pair", value: "Included" },
  { img: media("p16-box_11.jpg", 200), name: "Row footboard × 1", value: "Included" },
  { img: media("p16-box_12.jpg", 200), name: "Pegboard × 1", value: "Included" },
  { img: media("p16-box_9.jpg", 200), name: "Smith bars 1 pair", value: "Included" },
  { img: media("p16-box_10.jpg", 200), name: "360° landmine × 1", value: "Included" },
  { img: media("p16-box_7.jpg", 200), name: "Sandwich J-hooks 1 pair", value: "Included" },
  { img: media("p16-box_3.jpg", 200), name: "11-position leg holder × 1", value: "Included" },
  { img: media("p16-box_4.jpg", 200), name: "Lat pulldown extender × 1", value: "Included" },
  { img: media("p16-box_5.jpg", 200), name: "145 lb weight stack × 2", value: "ELITE" },
  { img: media("p16-box_1.jpg", 200), name: "Barbell collars × 6", value: "Included" },
  { img: media("p16-box_19.jpg", 200), name: "Accessory hooks × 8", value: "Included" },
];

export const LOGO = './assets/merach-logo-dark.svg';
