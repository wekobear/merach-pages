import { publicAsset } from './public-asset';
import { dollars } from './catalog/product-offer';
import { useState } from 'react';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Bike, Box, ChartNoAxesCombined,
  CircleDollarSign, Dumbbell, Footprints, Headphones, RotateCcw, ShieldCheck, Truck, Volume2,
} from 'lucide-react';
import { Button, Collapse, Link, Radio, RadioGroup } from '@/components/merach-ui';
import { CollectionCartProvider, CollectionCartTrigger } from './CollectionCart';
import { categoryNames, products, type CatalogProduct } from './catalog/rowing-catalog';
import { faqPanels } from './data/reading';
import { SeriesModels } from './SeriesModels';
import { StoreFooter, StoreHeader } from './StoreChrome';
import './education.css';
import './series-page.css';

const highlights = [
  { title: 'Compact Home Design', image: 'story-4.webp', position: '47% center' },
  { title: 'Smart Guidance & Tracking', image: 'story-5.webp', position: '35% center' },
  { title: 'Built for All Fitness Levels', image: 'story-1.webp', position: '54% center' },
  { title: 'Trusted Engineering', image: 'guide-2.webp', position: 'center' },
];

const sectionLinks = [
  ['Find Your Rowing', 'series-finder'], ['All Models', 'series-models'], ['Explore More', 'series-explore'],
  ['FAQs', 'series-faq'], ['Store Benefits', 'series-service'],
];

const lowestPriced = products.reduce((lowest, item) => Number(item.price) < Number(lowest.price) ? item : lowest);
const priorities = [
  { id: 'quiet', label: 'Smooth & Quiet', icon: Volume2, category: 'magnetic', reason: 'Magnetic resistance gives you fine control over intensity and a quiet stroke for training at home.' },
  { id: 'storage', label: 'Foldable & Easy to Store', icon: Box, category: 'water', reason: 'The NovaRow 950 and CoreRow R28 both have folding frames to help free up floor space between workouts.' },
  { id: 'tracking', label: 'Smart Tracking', icon: ChartNoAxesCombined, category: 'air', reason: 'The NovaRow R50 features a backlit LCD monitor and tracks your workout even when you are offline.' },
  { id: 'price', label: 'Price', icon: CircleDollarSign, category: lowestPriced.category, reason: `The lowest price in this collection is ${dollars.format(Number(lowestPriced.price))} for the ${lowestPriced.label}.` },
] as const;

const explore = [
  { title: 'Treadmills', href: 'https://merachfit.com/collections/treadmills', icon: Footprints },
  { title: 'Exercise Bikes', href: 'https://merachfit.com/collections/indoor-cycling-bikes', icon: Bike },
  { title: 'Essentials', href: 'https://merachfit.com/collections/training', icon: Dumbbell },
];

const services = [
  { title: 'Up to 2-Year Warranty', href: 'https://merachfit.com/pages/warranty', icon: ShieldCheck },
  { title: 'Free Shipping', href: 'https://merachfit.com/policies/shipping-policy', icon: Truck },
  { title: 'Customer Service', href: 'https://merachfit.com/pages/contact-us', icon: Headphones },
  { title: '30-Day Returns', href: 'https://merachfit.com/policies/refund-policy', icon: RotateCcw },
];

export function SeriesPage() {
  const [category, setCategory] = useState<CatalogProduct['category']>('air');
  const [priority, setPriority] = useState('');
  const [showMatch, setShowMatch] = useState(false);
  const choice = priorities.find(item => item.id === priority);

  function recommend() {
    if (!choice) return;
    setCategory(choice.category);
    setShowMatch(true);
  }

  return (
    <CollectionCartProvider>
      <Link className="skip-link" href="#main">Skip to content</Link>
      <StoreHeader scheme={1} cart={<CollectionCartTrigger />} />
      <main id="main" tabIndex={-1} className="series-page">
        <section className="series-hero" aria-labelledby="series-title">
          <div className="page-width">
            <header className="series-heading">
              <h1 id="series-title">Merach Rowing Machine Series</h1>
              <p>Full-Body Power Starts Here</p>
            </header>
            <ul className="series-highlights">
              {highlights.map(({ title, image, position }) => (
                <li key={title}>
                  <img src={publicAsset('assets/rowing/' + image)} alt="" style={{ objectPosition: position }} />
                  <h2>{title}</h2>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <nav className="series-section-links" aria-label="Rowing machine series sections">
          {sectionLinks.map(([label, id]) => <Link key={id} href={'#' + id} underline={false}>{label}</Link>)}
        </nav>

        <section id="series-finder" className="series-finder series-section" aria-labelledby="series-finder-title">
          <div className="page-width">
            <header className="series-heading">
              <h2 className="section-title" id="series-finder-title">Which Rower Is Right for You?</h2>
              <p>Take our quick quiz or compare models below to find the right fit.</p>
            </header>
            <div className="series-question">
              <h3>What matters most to you when choosing a rowing machine?</h3>
              <RadioGroup<string> className="series-options" value={priority} onChange={value => { setPriority(value); setShowMatch(false); }}
                ariaLabel="What matters most to you when choosing a rowing machine?">
                {priorities.map(({ id, label, icon: Icon }) => (
                  <Radio key={id} value={id} ariaLabel={label} className="series-choice">
                    <span className="series-choice-content"><Icon size={24} aria-hidden="true" />{label}</span>
                  </Radio>
                ))}
              </RadioGroup>
              <Button className="series-next" onClick={recommend} disabled={!choice || showMatch} iconRight={<ArrowRight />}>Next</Button>
              <div aria-live="polite">
                {showMatch && choice && <div className="series-match">
                  <h4>{categoryNames[choice.category]} rowing machines</h4>
                  <p>{choice.reason}</p>
                  <Link href="#series-models" onClick={() => setCategory(choice.category)} variant="brand">
                    View {categoryNames[choice.category].toLowerCase()} rowers <ArrowDown size={16} aria-hidden="true" />
                  </Link>
                </div>}
              </div>
            </div>
          </div>
        </section>

        <SeriesModels category={category} onCategoryChange={setCategory} />

        <section id="series-explore" className="series-explore series-section page-width" aria-labelledby="series-explore-title">
          <h2 className="section-title" id="series-explore-title">Explore More</h2>
          <div className="series-explore-list">
            {explore.map(({ title, href, icon: Icon }) => (
              <Link key={title} href={href} className="series-explore-link" underline={false} aria-label={'Explore ' + title}>
                <Icon className="series-explore-icon" aria-hidden="true" />
                <span><strong>{title}</strong><span className="series-explore-cta">Explore <ArrowUpRight size={16} aria-hidden="true" /></span></span>
              </Link>
            ))}
          </div>
        </section>
        <section id="series-faq" className="series-faq series-section" aria-labelledby="series-faq-title">
          <div className="page-width">
            <h2 className="section-title" id="series-faq-title">Frequently Asked Questions About Rowing Machines</h2>
            <div className="series-faq-panel"><Collapse items={faqPanels} /></div>
          </div>
        </section>
        <section id="series-service" className="series-service series-section page-width" aria-labelledby="series-service-title">
          <h2 className="section-title" id="series-service-title">Store Benefits</h2>
          <div className="series-services">
            {services.map(({ title, href, icon: Icon }) => (
              <Link key={title} href={href} className="series-service-link" underline={false}>
                <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
                <span>{title}<ArrowUpRight size={17} aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <StoreFooter />
    </CollectionCartProvider>
  );
}
