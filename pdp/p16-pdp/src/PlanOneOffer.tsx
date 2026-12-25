import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/merach-ui';
import { type VariantKey, VARIANTS } from './data';
import { formatMoney, openOfferForm, quote } from './pricing';
import { PRODUCT_TITLE, REVIEW_SUMMARY } from './productData';

export const art = './assets/plan-one/';

export function Icon({ mobile, desktop = mobile, alt = '' }: { mobile: string; desktop?: string; alt?: string }) {
  return <picture>
    {desktop !== mobile && <source media="(min-width: 960px)" srcSet={art + desktop} />}
    <img src={art + mobile} alt={alt} />
  </picture>;
}

const highlights = [
  ['f62e37caee0ef461.svg', '6d787e7b59588218.svg', 'Quick-Tilt™ switches between vertical and 7° Smith bar paths without tools.'],
  ['43cc38617e2e4749.svg', 'c71a2dad1a47ebbb.svg', 'The 3 × 3 in steel frame supports up to 2,000 lb.'],
  ['c62a91f58c1684b4.svg', '99f0e59cc443db93.svg', 'Independent 2:1 cable systems use aluminum pulleys with 31 height settings.'],
  ['ea2f1371f9caabd7.svg', '3827dc27a772f0e5.svg', 'Seven workout stations share a 38 sq ft footprint.'],
];

const code = 'WDAERO';

// Optional prototype state. The supplied design shows a duration, not a live campaign deadline.
function EventTimer() {
  const [endsAt] = useState(() => Date.now() + (6 * 86400 + 19 * 3600 + 8 * 60 + 31) * 1000);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= endsAt) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <span className="p1-countdown" role="timer">Ends in {values.map((value, i) =>
    <span key={i}>{i > 0 && ' : '}<b>{String(value).padStart(2, '0')}</b> {'DHMS'[i]}</span>
  )}</span>;
}

function Coupon() {
  const event = new URLSearchParams(location.search).get('offer') === 'event';
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  useEffect(() => {
    if (status === 'idle') return;
    const timer = window.setTimeout(() => setStatus('idle'), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }
  return <div data-anchor id="offer" className={event ? 'p1-coupon p1-event' : 'p1-coupon'}>
    <div className="p1-coupon-art" aria-hidden="true">
      {event ? <Icon mobile="90c9367e5a86a2e5.svg" desktop="4453e9cd52ded45e.svg" />
        : <Icon mobile="ea43357a141f46f3.svg" desktop="37a56d008f9c42e0.svg" />}
      <span>%</span><span>%</span>
    </div>
    <div className="p1-code">
      <div>Sample code · $60 off{event ? ' ' : <br />}<span>{code}</span></div>
      {event && <EventTimer />}
    </div>
    <Button className="p1-copy" onClick={copyCode} aria-live="polite">
      {status === 'copied' ? 'Copied' : status === 'manual' ? 'Select code' : 'Copy Code'}
    </Button>
  </div>;
}

export function ProductOffer({ variant, showPackages }: { variant: VariantKey; showPackages: boolean }) {
  const { discount, monthly } = quote(variant, []);
  return <div className="p1-intro">
    <div className="p1-identity">
      <span className="p1-new">New</span>
      <h1>{PRODUCT_TITLE}</h1>
      <p>Switch between vertical and 7° Smith bar paths with one pull.</p>
      <a href="#reviews" className="p1-reviews">
        <span className="flex" aria-hidden="true">
          <Icon mobile="706e7282053875b9.svg" /><Icon mobile="1f4e807d8903cbf7.svg" />
          <Icon mobile="706e7282053875b9.svg" /><Icon mobile="a79e40e98eab036b.svg" desktop="91d5bf7a3b4821ff.svg" />
          <Icon mobile="1f4e807d8903cbf7.svg" />
        </span>
        {REVIEW_SUMMARY.rating.toFixed(1)} <u>{REVIEW_SUMMARY.count} reviews</u>
      </a>
    </div>
    <div>
      <div className="purchase-label">{VARIANTS[variant].name} · Machine only</div>
      <div className="p1-price">
        <strong>{formatMoney(VARIANTS[variant].price)}</strong>
        <button className="purchase-saving" onClick={() => openOfferForm(variant)}>Save ${discount} with code</button>
      </div>
      <div className="p1-terms">
        <Icon mobile="c842d7c6848bf722.svg" desktop="166bb4fc8a93b0dd.svg" />
        <span>25% down on machine · {formatMoney(monthly)} · <a href="https://merachfit.com/pages/flex-hsa-fsa" target="_blank" rel="noreferrer">HSA/FSA eligible</a></span>
      </div>
    </div>
    <Coupon />
    <div className="p1-highlights">
      <ul>{highlights.map(([mobile, desktop, text]) =>
        <li key={mobile}><Icon mobile={mobile} desktop={desktop}/>{text}</li>
      )}</ul>
      <div className="flex items-center gap-6">
        <a href="#overview">Learn more</a>
        {showPackages && <a href="#packages" className="p2-jump">Choose a package <ChevronDown size={15} aria-hidden /></a>}
      </div>
    </div>
  </div>;
}

function PaymentMarks() {
  return <div className="p1-payments">
    <img src={art + 'b9bc4195e6c116ec.png'} alt="Klarna" loading="lazy" />
    <span>HSA / FSA</span>
    <Icon mobile="1177215451c59d6c.svg" desktop="520aebfad8de2d66.svg" alt="Visa" />
    <Icon mobile="51c740790ca1b6e8.svg" desktop="d5f90ef2d4ce18c7.svg" alt="Mastercard" />
    <Icon mobile="6e91d38886a509cb.svg" desktop="7c671e27553fef61.svg" alt="PayPal" />
    <span className="p1-apple" role="img" aria-label="Apple Pay">
      <Icon mobile="69360d3d0342240f.svg" desktop="c45c13dc7f742029.svg" />
      <Icon mobile="94699622ac21e8da.svg" desktop="3fd8b7ab64c00cfc.svg" />
      <Icon mobile="6bbda2d3a0806b1f.svg" desktop="cea28f01f84e9ca5.svg" />
      <Icon mobile="5c24029016979998.svg" desktop="397585872eeeddb5.svg" />
    </span>
  </div>;
}

export function Support({ variant, discount, threshold }: { variant: VariantKey; discount: number; threshold: number }) {
  return <section aria-label="Delivery, support and payment" className="p1-support">
    <details name="policies">
      <summary>
        <Icon mobile="0808777b0566bb49.svg" desktop="a6ba7ae86267b4ca.svg" />
        Free shipping · 30-day returns · lifetime frame warranty
        <Icon mobile="21f7b600805ffae7.svg" desktop="c1ecefc0fa6fe6dc.svg" />
      </summary>
      <p>Eligible orders ship free to the contiguous U.S. Delivery is curbside. Returns require approval within 30 days of delivery. The frame is covered for life and parts for two years.</p>
    </details>
    <details name="policies">
      <summary>
        <Icon mobile="a5622abaae242973.svg" desktop="2f03c4a9f92e94a6.svg" />
        Bundle &amp; save more
        <Icon mobile="21f7b600805ffae7.svg" desktop="ff27a5d0d45e0bdd.svg" />
      </summary>
      <p>Your setup qualifies for the ${discount} offer on orders of ${threshold.toLocaleString('en-US')} or more. <button className="underline" onClick={() => openOfferForm(variant)}>Get the bundle code by email</button></p>
    </details>
    <a href="https://merachfit.com/pages/merach-smith-assembly" target="_blank" rel="noreferrer">
      <Icon mobile="512c39b9152416df.svg" desktop="5ffe895a5b0c4fbb.svg" />Professional assembly available
    </a>
    <h3><Icon mobile="5b13d4542e1abee2.svg" desktop="c3b1a7dffc3dd570.svg" />Payment methods</h3>
    <PaymentMarks />
  </section>;
}
