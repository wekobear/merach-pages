import { GIFTS, VARIANTS, type GiftId, type VariantKey } from './data.ts';

export const EARLY_BIRD_DISCOUNT = 150;
export const PROMO_CODE = 'P16-150OFF';
const toCents = (dollars: number) => Math.round(dollars * 100);
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatMoney = (dollars: number) => money.format(dollars);

export function quote(variant: VariantKey, giftId: GiftId, selected: readonly { price: number }[]) {
  const gift = GIFTS.find(({ id }) => id === giftId)!;
  const accessoryCents = selected.reduce((cents, { price }) => cents + toCents(price), 0);
  const price = (toCents(VARIANTS[variant].price) + accessoryCents) / 100;
  return {
    gift,
    accessories: accessoryCents / 100,
    price,
    earlyBird: (toCents(price) - toCents(EARLY_BIRD_DISCOUNT)) / 100,
    monthly: price / 4,
  };
}

export function cartQuantity(machineCount: number, addOns: Readonly<Record<string, boolean>>) {
  return machineCount + Object.values(addOns).filter(Boolean).length;
}

export function stickyVisible(ctaBottom: number, viewportTop: number) {
  return ctaBottom < viewportTop;
}
