import { ImageOff } from 'lucide-react';
import { Image, Price, Rate, type MerachPriceProps } from '@/components/merach-ui';
import { dollars } from './product-offer';
import { wholeNumber, type CatalogProduct } from './rowing-catalog';
import './rower-details.css';

export function RowerImage({ product }: { product: CatalogProduct }) {
  return (
    <Image
      className="rower-image"
      src={product.image}
      alt={product.alt}
      aspectRatio="1.55"
      fit="contain"
      radius="none"
      fallback={<span className="rower-image-fallback" aria-hidden="true"><ImageOff size={24} />{product.alt}</span>}
    />
  );
}

type RowerPriceProps = { product: CatalogProduct } & Pick<MerachPriceProps, 'size' | 'tone'>;

export function RowerPrice({ product, size = 'lg', tone = 'promo' }: RowerPriceProps) {
  const present = Number(product.price);
  const original = Number(product.originalPrice);
  return (
    <div className="rower-price">
      <span className="sr-only">Current price {dollars.format(present)}, original price {dollars.format(original)}</span>
      <div aria-hidden="true">
        <Price price={present} originalPrice={original} size={size} tone={tone} symbol="$" />
      </div>
    </div>
  );
}

export function RowerRating({ product }: { product: CatalogProduct }) {
  const { rating, reviews } = product.details ?? {};
  if (rating == null || reviews == null || reviews <= 0) return null;
  return (
    <div className="rower-rating">
      <span className="sr-only">{rating} out of 5 stars, {wholeNumber.format(reviews)} reviews</span>
      <div aria-hidden="true"><Rate value={rating} size="sm" readOnly /></div>
      <span aria-hidden="true">{rating.toFixed(1)} ({wholeNumber.format(reviews)})</span>
    </div>
  );
}
