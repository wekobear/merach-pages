import { memo } from 'react';
import type { ReactNode } from 'react';
import { Card, Collapse, Comment, Descriptions, Table, Tag } from '@/components/merach-ui';
import type { MerachCollapseItem, MerachDescriptionItem, MerachTableColumn } from '@/components/merach-ui';
import { BOX_ITEMS, LOGO } from './data.ts';
import { formatMoney, quote } from './pricing.ts';

interface CompareRow extends Record<string, unknown> {
  id: string;
  feature: string;
  pro: string;
  elite: string;
}

function comparePrice(variant: 'pro' | 'elite', marker = '') {
  const { price, earlyBird } = quote(variant, 'plates', []);
  return `${formatMoney(earlyBird)}${marker} (reg. ${formatMoney(price)})`;
}

const COMPARE_ROWS: CompareRow[] = [
  { id: '1', feature: 'Resistance per side', pro: '220 lb (plate-loaded)', elite: '365 lb (145 lb stack + 220 lb plates)' },
  { id: '2', feature: 'Dual weight stacks', pro: '—', elite: '145 lb × 2, magnetic selector pins' },
  { id: '3', feature: 'Setup experience', pro: 'Load your own plates', elite: 'Ready out of the box — zero plates needed' },
  { id: '4', feature: 'Packages shipped', pro: '7 boxes', elite: '11 boxes' },
  { id: '5', feature: 'Frame & Smith rail', pro: '3×3" uprights · 7° + vertical · 2:1 cables', elite: '3×3" uprights · 7° + vertical · 2:1 cables' },
  { id: '6', feature: 'Best for', pro: 'Lifters who already own plates; budget flexibility', elite: 'Complete home gym — families & zero-setup buyers' },
  { id: '7', feature: 'Early-Bird price', pro: comparePrice('pro'), elite: comparePrice('elite', '*') },
];

const SPEC_ITEMS: MerachDescriptionItem[] = [
  { key: 'fp', label: 'Footprint', value: '38 sq ft' },
  { key: 'dim', label: 'Dimensions (W×D×H)', value: '78.74 × 69.41 × 85.08 in' },
  { key: 'ceil', label: 'Min. ceiling height', value: '96 in (8 ft) recommended' },
  { key: 'up', label: 'Uprights', value: '3×3 in, 14-gauge steel' },
  { key: 'sm', label: 'Smith machine', value: 'Vertical or 7° · 20 lock points · 35 lb bar' },
  { key: 'cb', label: 'Cable system', value: '2:1 ratio · 31 pulley heights' },
  { key: 'res', label: 'Resistance per side', value: '220 lb (PRO) · 365 lb (ELITE)' },
  { key: 'sa', label: 'Safety arms', value: '500 lb drop · 1,500 lb static' },
  { key: 'usr', label: 'Max user weight', value: '330 lb (150 kg)' },
  { key: 'pkg', label: 'Packages', value: '7 (PRO) · 11 (ELITE)' },
  { key: 'war', label: 'Warranty', value: 'Lifetime frame · 2-yr parts', span: 2 },
];

const FAQ_ITEMS: MerachCollapseItem[] = [
  {
    key: 'q1',
    title: 'How much ceiling height do I need?',
    content: 'At least 96 in (8 ft) is recommended. The steel frame stands 85.08 in tall.',
  },
  {
    key: 'q2',
    title: "What's the difference between P16 PRO and ELITE?",
    content:
      'Same commercial 3×3" frame, 7°/vertical Smith machine, and 2:1 cables. PRO is plate-loaded (220 lb/side). ELITE adds dual 145 lb weight stacks for 365 lb/side.',
  },
  {
    key: 'q3',
    title: 'Will third-party rack attachments fit?',
    content:
      'Most will — 1 in holes on 2 in centers, the common commercial pattern for J-cups, dip bars, and rack attachments.',
  },
  {
    key: 'q4',
    title: 'How long does delivery take, and how does it ship?',
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      'Free curbside delivery. PRO ships in 7 boxes, ELITE in 11 — boxes may arrive on different days. Typical delivery: 2–3 weeks after ordering.',
  },
  {
    key: 'q5',
    title: 'How hard is assembly?',
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      'Two people, roughly 3–5 hours with the included tools and manual. You can also book white-glove assembly service at checkout.',
  },
  {
    key: 'q6',
    title: "What's your return policy on a machine this size?",
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      '30-day money-back guarantee. We arrange freight pick-up so you do not need to re-pack all 7–11 boxes.',
  },
  {
    key: 'q7',
    title: 'Do I need to bolt it to the floor?',
    extra: <Tag intent="success" size="sm">NEW</Tag>,
    content:
      'No — the P16 is free-standing and stable on flat floors. Interlocking rubber floor tiles (optional add-on) protect flooring and reduce noise.',
  },
  {
    key: 'q8',
    title: 'What warranty comes with the P16?',
    content:
      'Lifetime frame coverage; pulleys, cables, and the Smith carriage are covered for 2 years. Extended AIG protection is available.',
  },
];

const SHORT_FAQ = [...FAQ_ITEMS.slice(0, 2),
  {
    key: 'q3',
    title: 'How long does delivery take, and how hard is assembly?',
    content: 'Free curbside delivery in 7 boxes (PRO) or 11 boxes (ELITE), typically 2–3 weeks. Two people take 3–5 hours, or book white-glove assembly at checkout.',
  },
  {
    key: 'q4',
    title: "What's your return policy on a machine this size?",
    content: '30-day money-back guarantee. We arrange freight pick-up so you do not need to re-pack all boxes.',
  },
];

const compareColumns: Array<MerachTableColumn<CompareRow>> = [
  {
    key: 'feature',
    title: 'Specification',
    dataIndex: 'feature',
    width: '26%',
    render: (val) => <span className="font-medium text-[#5F646A]">{String(val)}</span>,
  },
  {
    key: 'pro',
    title: 'P16 PRO',
    dataIndex: 'pro',
    width: '35%',
    render: (val) => <span className="text-[#18181B]">{String(val)}</span>,
  },
  {
    key: 'elite',
    title: (
      <span className="inline-flex items-center gap-2">
        <span>P16 ELITE</span>
        <Tag intent="brand" variant="solid" size="sm">
          Most Complete
        </Tag>
      </span>
    ),
    dataIndex: 'elite',
    width: '39%',
    render: (val) => <span className="font-medium text-black">{String(val)}</span>,
  },
];


const shortRows = COMPARE_ROWS.filter(({ id }) => id !== '6');
const shortSpecs = SPEC_ITEMS.filter(({ key }) => key !== 'usr' && key !== 'pkg');
const shortColumns = compareColumns.map((column, index) => ({ ...column, width: index === 0 ? '28%' : '36%' }));

export const Comparison = memo(function Comparison({ compact = false, children }: { compact?: boolean; children?: ReactNode }) {
  return (
    <Card surface="white" padded={false} className={`overflow-hidden border-[#D9D9D6] ${compact ? '' : 'mt-10'}`}>
      <Table columns={compact ? shortColumns : compareColumns} dataSource={compact ? shortRows : COMPARE_ROWS} rowKey="id" striped />
      {children}
    </Card>
  );
});

export const BoxGrid = memo(function BoxGrid() {
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-6">
      {BOX_ITEMS.map((item) => (
        <Card key={item.name} surface="white" hoverable padded={false} className="border-[#D9D9D6] p-3">
          <div className="aspect-square overflow-hidden rounded-[4px] bg-[#F6F6F6] p-2">
            <img src={item.img} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-contain" />
          </div>
          <div className="mt-2.5 text-xs font-semibold text-black">{item.name}</div>
          <div className="mt-0.5 text-xs text-[#5F646A] line-through">{item.value}</div>
        </Card>
      ))}
    </div>
  );
});

const firstFaq = ['q1'];
export const SpecsAndFAQ = memo(function SpecsAndFAQ({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`grid grid-cols-1 gap-8 lg:grid-cols-2 ${compact ? '' : 'mt-8'}`}>
      <Card surface="white" className="self-start border-[#D9D9D6]">
        <Descriptions title="Technical Specifications" items={compact ? shortSpecs : SPEC_ITEMS} columns={1} bordered />
      </Card>
      <Collapse items={compact ? SHORT_FAQ : FAQ_ITEMS} defaultActiveKeys={firstFaq} accordion />
    </div>
  );
});

const REVIEWS = [
  { author: "Sarah K.", rating: 5, datetime: "P16 ELITE · Texas",
    full: "Replaced my rack and cable machine. The 7° path feels natural on incline presses, and switching back is one pull. Assembly took my husband and me about 4 hours.",
    short: "Replaced my rack and cable machine. The 7° path feels natural on incline presses, and switching back is one pull." },
  { author: "Marcus T.", rating: 5, datetime: "P16 PRO · Colorado",
    full: "Cable feel is smooth for the price class — no stick on long sets. I loaded 315 on the smith with the safety arms set low. Rock solid.",
    short: "Cable feel is smooth for the price class — no stick on long sets. Loaded 315 on the smith with safety arms set low. Rock solid." },
  { author: "Jen & Ryan", rating: 4, datetime: "P16 ELITE · Florida",
    full: "We train together on opposite stacks — that is the whole reason we upgraded. Wish I had booked the assembly service though, 11 boxes is a lot.",
    short: "We train together on opposite stacks — that is the whole reason we upgraded. Super stable footprint." },
];
const verified = <Tag intent="success" size="sm">Verified</Tag>;

export const ReviewCards = memo(function ReviewCards({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`grid grid-cols-1 gap-4 md:grid-cols-3 ${compact ? '' : 'mt-6'}`}>
      {REVIEWS.map(({ author, rating, datetime, full, short }) => (
        <Card key={author} surface="white" hoverable className="border-[#D9D9D6]">
          <Comment author={author} rating={rating} badge={verified} datetime={datetime} content={compact ? short : full} />
        </Card>
      ))}
    </div>
  );
});

const NAV = {
  plan1: [['buy', 'Black Friday'], ['compare', 'Strength'], ['box', 'Cardio'], ['reviews', 'Explore']],
  plan2: [['p2-buy', 'Promotions'], ['p2-overview', 'Smith Machines'], ['p2-box', 'Accessories'], ['p2-specs', 'Specs']],
};

export function PlanHeader({ compact = false, planSwitcher, cartCount, onCart }: {
  compact?: boolean;
  planSwitcher: ReactNode;
  cartCount: number;
  onCart: () => void;
}) {
  const nav = (
    <nav className={`hidden items-center gap-6 text-sm font-medium text-[#18181B] ${compact ? 'lg:flex' : 'md:flex'}`}>
      {NAV[compact ? 'plan2' : 'plan1'].map(([target, label], index) => (
        <a key={target} href={`#${target}`} className={index ? 'hover:text-[#0077A8]' : 'text-[#B93812] hover:opacity-75'}>{label}</a>
      ))}
    </nav>
  );
  const logo = (
    <a href={compact ? '#p2-top' : '#top'} aria-label="MERACH" className={`inline-flex items-center gap-2.5 ${compact ? '' : 'md:justify-self-center'}`}>
      <img src={LOGO} alt="MERACH" width={97} height={20} className={compact ? 'h-5 w-auto' : 'h-[22px] w-auto'} />
      {compact && <span className="hidden border-l border-[#D9D9D6] pl-2.5 text-xs font-semibold tracking-wider text-[#5F646A] sm:inline">STORE</span>}
    </a>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-[#D9D9D6] bg-white">
      <div className={`mx-auto h-16 max-w-[1360px] items-center gap-4 px-4 md:px-9 ${
        compact ? 'flex justify-between' : 'grid grid-cols-2 md:grid-cols-3'
      }`}>
        {compact ? <div className="flex items-center gap-8">{logo}{nav}</div> : <>{nav}{logo}</>}
        <div className="flex items-center justify-end gap-3 sm:gap-4">
          <button type="button" onClick={onCart} className="hidden cursor-pointer text-sm font-medium text-[#18181B] hover:text-[#0077A8] sm:inline">
            Cart ({cartCount})
          </button>
          {planSwitcher}
        </div>
      </div>
    </header>
  );
}

export function GalleryThumbnails({ compact = false, gallery, active, onSelect }: {
  compact?: boolean;
  gallery: readonly { src: string; thumb: string; alt: string }[];
  active: number | null;
  onSelect: (index: number) => void;
}) {
  return gallery.map(({ src, thumb, alt }, index) => (
    <button key={src} type="button" onClick={() => onSelect(index)}
      aria-label={`${compact ? 'Select gallery image' : 'View image'} ${index + 1}`} aria-pressed={active === index}
      className={`cursor-pointer overflow-hidden border p-1 transition-colors ${
        compact ? 'h-14 w-14 rounded-[4px] bg-[#F6F6F6]' : 'h-16 w-20 rounded-[6px] bg-white'
      } ${active === index ? 'border-2 border-[#0077A8]' : 'border-[#D9D9D6] hover:border-[#0077A8]'}`}>
      <img loading="lazy" decoding="async" src={thumb} alt={alt} className="h-full w-full object-contain" />
    </button>
  ));
}
