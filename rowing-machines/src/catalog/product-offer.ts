import type { CatalogProduct } from './rowing-catalog';

export const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function productScenario(href: string) {
  if (href === 'https://merachfit.com/products/novarow-950-dual-resistance-rowing-machine') {
    return 'Headphones on. Row to your own rhythm.';
  }
}

export function productLinkName(product: Pick<CatalogProduct, 'label' | 'price' | 'originalPrice'>, badges: string[]) {
  return [
    product.label,
    ...badges,
    'Current price ' + dollars.format(Number(product.price)),
    'Original price ' + dollars.format(Number(product.originalPrice)),
  ].join(', ');
}

export function isDiscountTag(label: string) {
  return label.startsWith('$') && label.endsWith(' OFF');
}
