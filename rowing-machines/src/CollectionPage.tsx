import { publicAsset } from './public-asset';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import { Button, Image, Link, ProductCard } from '@/components/merach-ui';
import collection from './data/collection.json';
import { StoreHeader, StoreFooter } from './StoreChrome';
import { Education } from './Education';
import { ProductTag } from './catalog/ProductTag';
import { productLinkName, productScenario } from './catalog/product-offer';

type Group = (typeof collection.groups)[number];

function ProductShelf({ group }: { group: Group }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const id = group.title.split(' ')[0].toLowerCase();

  useEffect(() => {
    const list = rail.current;
    if (!list) return;
    const update = () => {
      const start = list.scrollLeft <= 2;
      const end = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', update);
    };
  }, []);

  function advance(direction: number) {
    const list = rail.current;
    const [first, second] = list?.children ?? [];
    if (!list || !first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const visible = Math.max(1, Math.round(list.clientWidth / step));
    // At the last (partly filled) viewport the scroll offset can sit between two snap points.
    const next = direction > 0 ? Math.floor(list.scrollLeft / step + 0.02) + visible
      : Math.ceil(list.scrollLeft / step - 0.02) - visible;
    list.scrollTo({ left: next * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return (
    <section id={id} className="shelf page-width" aria-labelledby={id + '-heading'}>
      <div className="shelf-heading">
        <h2 id={id + '-heading'} className="section-title">{group.title}</h2>
        {!(edges.start && edges.end) && (
          <div className="shelf-controls">
            <Button variant="outline" className="square-control" aria-label={'Previous ' + group.title + ' products'}
              aria-controls={id + '-list'} disabled={edges.start} onClick={() => advance(-1)}><ChevronLeft /></Button>
            <Button variant="outline" className="square-control" aria-label={'Next ' + group.title + ' products'}
              aria-controls={id + '-list'} disabled={edges.end} onClick={() => advance(1)}><ChevronRight /></Button>
          </div>
        )}
      </div>
      <ul ref={rail} id={id + '-list'} aria-labelledby={id + '-heading'} className="product-track">
        {group.products.map(product => {
          const price = Number(product.price);
          const originalPrice = Number(product.originalPrice);
          const scenario = productScenario(product.href);

          return (
            <li key={product.href}>
              <Link href={product.href} className="product-link" underline={false} aria-label={productLinkName(product, product.badges)}
                aria-description={scenario}
                onFocus={({ currentTarget }) => {
                  if (currentTarget.matches(':focus-visible')) {
                    currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
                  }
                }}
              >
                <ProductCard className={scenario ? 'collection-card product-tile product-tile--with-scenario' : 'collection-card product-tile'}
                  title={product.label} subtitle={scenario} price={price}
                  originalPrice={originalPrice} symbol="$"
                  image={<div className="product-media">
                    <Image className="product-image" src={publicAsset(product.image)} alt={product.alt} height="100%" fit="contain" radius="none"
                      fallback={<span className="product-image-fallback" aria-hidden="true">
                        <ImageOff size={28} />
                        {product.alt}
                      </span>}
                    />
                    <div className="product-badges">
                      {product.badges.map(label => <ProductTag key={label} label={label} />)}
                    </div>
                  </div>}
                />
                <ArrowUpRight aria-hidden="true" className="product-arrow" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CollectionPage() {
  const { hero, groups } = collection;
  return (
    <>
      <Link className="skip-link" href="#main">Skip to content</Link>
      <StoreHeader />
      <main id="main" tabIndex={-1}>
        <section className="collection-hero" aria-labelledby="collection-title">
          <picture>
            <source media="(max-width: 767px)" srcSet={publicAsset(hero.mobile)} />
            <img src={publicAsset(hero.desktop)} alt="" fetchPriority="high" width="2200" height="726" />
          </picture>
          <div className="page-width hero-grid">
            <div className="hero-copy">
              <h1 id="collection-title">{hero.title}</h1>
              <p>{hero.description}</p>
            </div>
          </div>
        </section>
        <div className="catalog">
          {groups.map(group => <ProductShelf key={group.title} group={group} />)}
        </div>
        <Education />
      </main>
      <StoreFooter />
    </>
  );
}
