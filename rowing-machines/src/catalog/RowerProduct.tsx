import { memo } from 'react';
import { Bookmark } from 'lucide-react';
import { Button, Card, Checkbox, Link } from '@/components/merach-ui';
import { AddToCollectionCart } from '../CollectionCart';
import { RowerHighlightStrip } from './RowerHighlightStrip';
import { RowerImage, RowerPrice, RowerRating } from './RowerDetails';
import { ProductTag } from './ProductTag';
import { isDiscountTag, productLinkName, productScenario } from './product-offer';
import { wholeNumber, type CatalogProduct } from './rowing-catalog';

interface RowerProductProps {
  product: CatalogProduct;
  iconHighlights: boolean;
  saved: boolean;
  compared: boolean;
  compareDisabled: boolean;
  onSave: (href: string) => void;
  onCompare: (href: string) => void;
}

export const RowerProduct = memo(function RowerProduct({
  product, iconHighlights, saved, compared, compareDisabled, onSave, onCompare,
}: RowerProductProps) {
  const scenario = productScenario(product.href);
  const details = product.details;
  const capacityLabel = details?.capacityLb == null ? undefined : wholeNumber.format(details.capacityLb) + ' lb capacity';
  const features = [capacityLabel, ...(details?.features ?? [])].filter(Boolean);
  const badges = [...product.badges].sort((a, b) => Number(isDiscountTag(b)) - Number(isDiscountTag(a)));

  return (
    <Card className={'rower-product' + (scenario ? ' rower-product--with-scenario' : '')} padded={false}>
      <Link className="rower-pdp-link" href={product.href} underline={false} aria-label={productLinkName(product, badges)} aria-description={scenario}>
        <div className="rower-product-media">
          <RowerImage product={product} />
          <div className="rower-product-tags">
            {badges.map(label => <ProductTag key={label} label={label} />)}
          </div>
        </div>
        <h3 className="rower-product-title">{product.label}</h3>
      </Link>
      <Button
        variant="ghost"
        className="rower-save square-control"
        aria-label={'Save ' + product.label}
        aria-pressed={saved}
        onClick={() => onSave(product.href)}
      >
        <Bookmark size={19} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
      </Button>
      <div className="rower-product-body">
        {features.length > 0 && <p className="rower-product-features">{features.slice(0, 2).join(' · ')}</p>}
        <RowerRating product={product} />
        {!!details?.highlights.length && (iconHighlights ? (
          <RowerHighlightStrip items={details.highlights} productName={product.label}
            id={'highlights-' + product.href.split('/').pop()} />
        ) : (
          <ul className="rower-highlights" aria-label="Product highlights">
            {details.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}
          </ul>
        ))}
        <div className="rower-product-pricing">
          {scenario && <p className="rower-scenario" aria-hidden="true">{scenario}</p>}
          <RowerPrice product={product} />
        </div>
        <div className="rower-product-actions">
          <Checkbox className="rower-compare-check" checked={compared} disabled={compareDisabled}
            ariaLabel={'Compare ' + product.label} onChange={() => onCompare(product.href)}>
            Compare
          </Checkbox>
          <AddToCollectionCart href={product.href} title={product.label} image={product.image} />
        </div>
      </div>
    </Card>
  );
});
