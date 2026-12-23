import { publicAsset } from './public-asset';
import { ArrowUpRight } from 'lucide-react';
import { Card, Collapse, Image, Link } from '@/components/merach-ui';
import { CollectionCartProvider, CollectionCartTrigger } from './CollectionCart';
import { PrototypeCatalog } from './PrototypeCatalog';
import { StoreFooter, StoreHeader } from './StoreChrome';
import { catalogHero } from './collection-media';
import collection from './data/collection.json';
import { faqPanels } from './data/reading';
import stories from './data/rowing-stories.json';
import './education.css';
import './prototype-page.css';

function RowingQuestions() {
  return (
    <section className="prototype-faq" aria-labelledby="prototype-faq-title">
      <div className="page-width prototype-faq-grid">
        <h2 className="section-title" id="prototype-faq-title">Frequent Questions About Rowing Machines</h2>
        <Card className="collection-card prototype-faq-card" padded={false} surface="white">
          <Collapse items={faqPanels} />
        </Card>
      </div>
    </section>
  );
}

function RowingStories() {
  return (
    <section className="prototype-stories" aria-labelledby="prototype-stories-title">
      <div className="page-width">
        <h2 className="section-title" id="prototype-stories-title">Great Blog For You</h2>
        <ul className="prototype-story-list">
          {stories.map(({ title, href, image }, index) => (
            <li key={href}>
              <Link className="prototype-story-link" href={href} underline={false} aria-labelledby={`rowing-story-${index}`}>
                <Card className="collection-card prototype-story-card" padded={false} surface="white">
                  <Image className="prototype-story-media" src={publicAsset(image)} alt="" aspectRatio="4 / 3" />
                  <div className="prototype-story-copy">
                    <h3 id={`rowing-story-${index}`}>{title}</h3>
                    <span className="prototype-story-action" aria-hidden="true">
                      Learn More <ArrowUpRight size={15} />
                    </span>
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PrototypePage() {
  return (
    <CollectionCartProvider>
      <Link className="skip-link" href="#main">Skip to content</Link>
      <StoreHeader scheme={2} cart={<CollectionCartTrigger />} />
      <main id="main" tabIndex={-1} className="prototype-collection">
        <picture className="prototype-lifestyle">
          <source type={catalogHero.type} srcSet={catalogHero.srcSet} sizes={catalogHero.sizes} />
          <img src={catalogHero.fallback} alt="" width="1920" height="1003" fetchPriority="high" />
        </picture>
        <section className="prototype-products" aria-labelledby="prototype-products-title">
          <header className="page-width prototype-products-head">
            <h1 id="prototype-products-title">All Rowing Machines</h1>
            <p>{collection.hero.description}</p>
          </header>
          <PrototypeCatalog />
        </section>
        <RowingQuestions />
        <RowingStories />
      </main>
      <StoreFooter />
    </CollectionCartProvider>
  );
}
