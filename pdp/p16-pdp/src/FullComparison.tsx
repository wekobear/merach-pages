import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/merach-ui';
import { GIFTS, PRODUCT_GALLERY, VARIANTS, type VariantKey } from './data';
import { formatMoney } from './pricing';
import './full-comparison.css';

const models = ['pro', 'elite'] as const;
const features = [
  { label: 'Built-in weight stacks', pro: false, elite: true },
  { label: 'Pin-select resistance', pro: false, elite: true },
  { label: 'Olympic plate loading', pro: true, elite: true },
  { label: 'Quick-Tilt Smith bar', pro: true, elite: true },
  { label: 'Independent cable pulleys', pro: true, elite: true },
] as const;

const includedGifts = `${GIFTS.map(gift => gift.name).join(' + ')} ($129.98 value)`;

const specifications: ReadonlyArray<{ label: string; pro: string; elite: string }> = [
  { label: 'Series', pro: 'P16 All-in-One Smith', elite: 'P16 All-in-One Smith' },
  { label: 'Positioning', pro: 'Plate-Loaded Power Rack & Smith', elite: 'Dual-Stack Commercial All-in-One' },
  { label: 'Target User', pro: 'Lifters who already own Olympic plates', elite: 'Home & studio athletes wanting quick pin-select sets' },
  { label: 'Loading System', pro: 'Olympic plates (2 in sleeves)', elite: 'Built-in dual 145 lb stacks + Olympic plates' },
  { label: 'Dual Weight Stacks', pro: '—', elite: '2 × 145 lb (290 lb total)' },
  { label: 'Max Resistance per Side', pro: '220 lb (plate-loaded)', elite: '365 lb (145 lb stack + 220 lb plates)' },
  { label: 'Smith Machine Path', pro: 'Vertical (0°) & 7° Quick-Tilt', elite: 'Vertical (0°) & 7° Quick-Tilt' },
  { label: 'Smith Bar & Lock Points', pro: '35 lb bar · 20 lock points', elite: '35 lb bar · 20 lock points' },
  { label: 'Max Smith Bar Load', pro: '400 lb (180 kg)', elite: '400 lb (180 kg)' },
  { label: 'Cable Crossover System', pro: '2:1 ratio · Machined aluminum pulleys', elite: '2:1 ratio · Machined aluminum pulleys' },
  { label: 'Pulley Height Positions', pro: '31 laser-etched stops', elite: '31 laser-etched stops' },
  { label: 'Frame & Uprights', pro: '3×3 in, 14-gauge steel · 1 in holes (2 in spacing)', elite: '3×3 in, 14-gauge steel · 1 in holes (2 in spacing)' },
  { label: 'Total Load Rating', pro: '2,000 lb total capacity', elite: '2,000 lb total capacity' },
  { label: 'Safety Arms Rating', pro: '500 lb ASTM drop-tested · 1,500 lb static', elite: '500 lb ASTM drop-tested · 1,500 lb static' },
  { label: 'Dimensions (W×D×H)', pro: '78.74 × 69.41 × 85.08 in', elite: '78.74 × 69.41 × 85.08 in' },
  { label: 'Footprint & Min. Ceiling', pro: '38 sq ft · 96 in (8 ft) ceiling', elite: '38 sq ft · 96 in (8 ft) ceiling' },
  { label: 'Included Free Gifts', pro: includedGifts, elite: includedGifts },
  { label: 'Shipping Packages', pro: '7 boxes · Curbside delivery', elite: '11 boxes · Curbside delivery' },
  { label: 'Warranty', pro: 'Lifetime frame · 2-year parts', elite: 'Lifetime frame · 2-year parts' },
  { label: 'Price', pro: formatMoney(VARIANTS.pro.price), elite: formatMoney(VARIANTS.elite.price) },
];

function FeatureStatus({ included }: { included: boolean }) {
  const Icon = included ? Check : X;
  return (
    <>
      <Icon aria-hidden="true" size={20} strokeWidth={2.5}
        className={included ? 'p16-compare-included' : 'p16-compare-excluded'} />
      <span className="sr-only">{included ? 'Included' : 'Not included'}</span>
    </>
  );
}

export function FullComparison({ onSelectVariant }: { onSelectVariant: (model: VariantKey) => void }) {
  const [plan, setPlan] = useState<1 | 2>(2);
  useEffect(() => {
    if (window.location.hash === '#p2-full-compare') {
      document.getElementById('p2-full-compare')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, []);

  const light = plan === 2;
  const theme = light ? 'p16-light-compare' : 'p16-dark-compare';

  return (
    <section id="p2-full-compare" aria-labelledby="p2-full-compare-heading"
      className={`p16-full-compare scroll-mt-32 ${theme}`}>
      {!light && <div aria-hidden="true" className="p16-dark-compare__glow" />}
      <div className={`p16-full-compare__inner ${theme}__inner`}>
        <div className="p16-compare-switch" role="group" aria-label="完整产品对比展示方案">
          {([1, 2] as const).map(number => (
            <button key={number} type="button" aria-pressed={plan === number}
              onClick={() => setPlan(number)}>方案 {number}</button>
          ))}
        </div>
        <header className={`${theme}__header`}>
          <h2 id="p2-full-compare-heading" className={`${theme}__title`}>Ready to Lift?</h2>
          <p className={`${theme}__subtitle`}>
            Two configurations, one commercial-grade chassis. Both include free curbside delivery, a lifetime frame
            warranty, and 2-year parts coverage. Pick the resistance system that matches your training.
          </p>
        </header>
        <div className={`${theme}__table-wrap`}>
          <table className={`${theme}__table`} aria-label="P16 PRO and P16 ELITE comparison">
            <thead>
              <tr>
                <th scope="col">{light ? 'Features' : 'Specification'}</th>
                {models.map((model, index) => (
                  <th key={model} scope="col">
                    {light && <img alt="" src={PRODUCT_GALLERY[index].thumb}
                      width={120} height={100} loading="lazy" decoding="async" />}
                    <span className={`${theme}__model`}>{VARIANTS[model].name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            {light && (
              <tbody>
                {features.map(row => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {models.map(model => <td key={model}><FeatureStatus included={row[model]} /></td>)}
                  </tr>
                ))}
              </tbody>
            )}
            <tbody>
              {light && <tr className="p16-compare-spec-heading"><th scope="rowgroup" colSpan={3}>Specifications</th></tr>}
              {specifications.map(row => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {models.map(model => <td key={model}>{row[model]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`${theme}__actions`}>
          {models.map(model => light ? (
            <Button key={model} variant={model === 'pro' ? 'primary' : 'outline'} size="lg"
              onClick={() => onSelectVariant(model)}>Select {VARIANTS[model].name}</Button>
          ) : (
            <button key={model} type="button" onClick={() => onSelectVariant(model)}
              className={`p16-dark-compare__btn p16-dark-compare__btn--${model === 'pro' ? 'solid' : 'outline'}`}>
              {VARIANTS[model].name} — {model === 'pro' ? 'Plate-Loaded' : 'Dual 145 lb Stacks'} · {formatMoney(VARIANTS[model].price)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
