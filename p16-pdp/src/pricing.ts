import { VARIANTS, type VariantKey } from './data.ts';

const tiers = [
  { threshold: 3500, discount: 200 },
  { threshold: 2500, discount: 150 },
  { threshold: 1500, discount: 100 },
] as const;

const toCents = (dollars: number) => Math.round(dollars * 100);
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatMoney = (dollars: number) => money.format(dollars);

export function bundleOffer(subtotal: number) {
  return tiers.find(({ threshold }) => toCents(subtotal) >= threshold * 100)
    ?? { threshold: 0, discount: 0 };
}

export function quote(variant: VariantKey, selected: readonly { price: number; quantity?: number }[]) {
  const accessoryCents = selected.reduce((cents, { price, quantity = 1 }) => cents + toCents(price) * quantity, 0);
  const price = (toCents(VARIANTS[variant].price) + accessoryCents) / 100;
  const { threshold, discount } = bundleOffer(price);
  return {
    accessories: accessoryCents / 100, price, threshold, discount,
    discountedPrice: (toCents(price) - toCents(discount)) / 100,
    monthly: price / 4,
  };
}

export function openOfferForm(variant: VariantKey) {
  const url = new URL('https://merachfit.com/products/all-in-one-angled-smith-machine-p16');
  url.searchParams.set('variant', VARIANTS[variant].shopifyId);
  url.hash = 'shopify-block-AaWZZZnRnaVBOaG51Q__hulk_contact_form_builder_form_block_UMyLE4';
  window.open(url.href, '_blank', 'noopener,noreferrer');
}

export function cartQuantity(machineCount: number, addOns: Readonly<Record<string, boolean>>) {
  return machineCount + Object.values(addOns).filter(Boolean).length;
}

export function stickyVisible(ctaBottom: number, viewportTop: number) {
  return ctaBottom < viewportTop;
}
