import { publicAsset } from './public-asset';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button, Card, Link, Tabs } from '@/components/merach-ui';
import editorial from './data/editorial.json';
import { comparisonLimit, RowerComparison } from './catalog/RowerComparison';
import { RowerImage, RowerPrice } from './catalog/RowerDetails';
import { categoryNames, products, productsByHref, type CatalogProduct } from './catalog/rowing-catalog';
import './series-models.css';

type Category = CatalogProduct['category'];

const series = [
  { key: 'air', heading: 'Feels natural and instantly responsive', guide: editorial.guide.items[0] },
  { key: 'water', heading: 'Smooth strokes with the sound of water', guide: editorial.guide.items[1] },
  { key: 'magnetic', heading: 'Quiet resistance for training at home', guide: editorial.guide.items[2] },
] as const;

function SeriesProduct({ product }: { product: CatalogProduct }) {
  const details = product.details;
  return (
    <Card className="collection-card series-product" padded={false}>
      <Link className="series-product-link" href={product.href} underline={false} aria-label={product.label}>
        <RowerImage product={product} />
        <h3>{product.label}</h3>
      </Link>
      <div className="series-product-offer">
        <RowerPrice product={product} />
        <Link className="series-buy" href={product.href} underline={false} aria-label={`Shop now — ${product.label}`}>Shop Now</Link>
      </div>
      <dl className="series-product-specs">
        <div><dt>Rower type</dt><dd>{categoryNames[product.category]} resistance</dd></div>
        {details?.features.length ? <div><dt>Features</dt><dd>{details.features.join(' · ')}</dd></div> : null}
        {details?.capacityLb != null
          ? <div><dt>Weight capacity</dt><dd>{details.capacityLb} lb</dd></div>
          : details?.purposes.length ? <div><dt>Workout purpose</dt><dd>{details.purposes.join(' · ')}</dd></div> : null}
      </dl>
    </Card>
  );
}

interface SeriesModelsProps {
  category: Category;
  onCategoryChange: (category: Category) => void;
}

export function SeriesModels({ category, onCategoryChange }: SeriesModelsProps) {
  const [comparison, setComparison] = useState<CatalogProduct[] | null>(null);
  const featured = products.filter(product => product.category === category).slice(0, comparisonLimit);
  const tabs = series.map(({ key, heading, guide }) => ({
    key,
    label: categoryNames[key] + ' Rowing',
    content: category === key ? (
      <>
        <div className="series-resistance-banner">
          <h3>{heading}</h3>
          <img src={publicAsset(guide.poster)} alt="" loading="lazy" width="800" height="800" />
        </div>
        <ul className="series-model-grid">
          {featured.map(product => <li key={product.href}><SeriesProduct product={product} /></li>)}
        </ul>
        <div className="series-model-actions">
          <Link className="series-view-all" href={guide.link.href} underline={false}
            aria-label={`View all ${categoryNames[key].toLowerCase()} rowers`}>View All</Link>
          <Button className="series-compare" variant="ghost" aria-haspopup="dialog"
            onClick={() => setComparison(featured)} iconRight={<ChevronRight aria-hidden="true" />}>Compare</Button>
        </div>
      </>
    ) : null,
  }));

  return (
    <section id="series-models" className="series-models" aria-labelledby="series-models-title">
      <div className="page-width">
        <h2 id="series-models-title" className="sr-only">All Models</h2>
        <Tabs className="series-model-tabs" variant="pill" ariaLabel="Rowing resistance type"
          items={tabs} value={category} onChange={key => {
            const match = series.find(item => item.key === key);
            if (match) onCategoryChange(match.key);
          }} />
        {comparison !== null && (
          <RowerComparison open selected={comparison} onClose={() => setComparison(null)}
            onRemove={href => setComparison(current => current?.filter(product => product.href !== href) ?? null)}
            onAdd={href => {
              const product = productsByHref.get(href);
              if (!product) return;
              setComparison(current => current && current.length < comparisonLimit && !current.includes(product)
                ? [...current, product] : current);
            }} />
        )}
      </div>
    </section>
  );
}
