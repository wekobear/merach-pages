import { memo } from 'react';
import { Card, Collapse, Comment, Descriptions, Table, Tag } from '@/components/merach-ui';
import type { MerachCollapseItem, MerachDescriptionItem, MerachTableColumn } from '@/components/merach-ui';
import { BOX_ITEMS, VARIANTS } from './data.ts';
import { REVIEWS } from './productData';
import { formatMoney } from './pricing.ts';

interface CompareRow extends Record<string, unknown> {
  id: string;
  feature: string;
  pro: string;
  elite: string;
}

const COMPARE_ROWS: CompareRow[] = [
  { id: '1', feature: 'Resistance per side', pro: '220 lb (plate-loaded)', elite: '365 lb (145 lb stack + 220 lb plates)' },
  { id: '2', feature: 'Dual weight stacks', pro: '—', elite: 'Two 145 lb stacks' },
  { id: '3', feature: 'Loading system', pro: 'Olympic plates', elite: 'Built-in stacks with additional plate loading' },
  { id: '4', feature: 'Packages shipped', pro: '7 boxes', elite: '11 boxes' },
  { id: '5', feature: 'Frame & Smith rail', pro: '3×3" uprights · 7° + vertical · 2:1 cables', elite: '3×3" uprights · 7° + vertical · 2:1 cables' },
  { id: '6', feature: 'Footprint', pro: '38 sq ft', elite: '38 sq ft' },
  { id: '7', feature: 'Price', pro: formatMoney(VARIANTS.pro.price), elite: formatMoney(VARIANTS.elite.price) },
];

const SPEC_ITEMS: MerachDescriptionItem[] = [
  { key: 'fp', label: 'Footprint', value: '38 sq ft' },
  { key: 'dim', label: 'Dimensions (W×D×H)', value: '78.74 × 69.41 × 85.08 in' },
  { key: 'ceil', label: 'Min. ceiling height', value: '96 in (8 ft) recommended' },
  { key: 'wt', label: 'Product weight', value: '811.3 lb (368 kg)' },
  { key: 'up', label: 'Uprights', value: '3×3 in, 14-gauge steel, front and rear' },
  { key: 'sm', label: 'Smith machine', value: 'Vertical or 7° · 20 lock points · 35 lb bar' },
  { key: 'cb', label: 'Cable system', value: '2:1 ratio · 31 pulley heights' },
  { key: 'bar', label: 'Max Smith bar load', value: '400 lb (180 kg)' },
  { key: 'stack', label: 'ELITE weight stacks', value: '145 lb per side' },
  { key: 'res', label: 'Resistance per side', value: '220 lb (PRO) · 365 lb (ELITE)' },
  { key: 'sa', label: 'Safety arms', value: '500 lb drop · 1,500 lb static' },
  { key: 'usr', label: 'Max user weight', value: '330 lb (150 kg)' },
  { key: 'pkg', label: 'Packages', value: '7 (PRO) · 11 (ELITE)' },
  { key: 'war', label: 'Warranty', value: 'Lifetime frame · 2-yr parts', span: 2 },
];

const FAQ_ITEMS: MerachCollapseItem[] = [
  {
    key: 'q1', title: 'How much ceiling height do I need?',
    content: 'The machine is 85.08 in tall. Allow at least 96 in (8 ft) of ceiling height.',
  },
  {
    key: 'q2', title: 'Will third-party rack attachments fit?',
    content: 'Check the attachment against the upright dimensions. The uprights have 1 in holes spaced 2 in apart.',
  },
  {
    key: 'q3', title: 'How do the PRO and ELITE differ?',
    content: 'Both have the same frame, Smith bar and cable system. PRO takes up to 220 lb of plates per side. ELITE adds a 145 lb stack on each side, bringing the maximum to 365 lb per side.',
  },
  {
    key: 'q4', title: 'How does the P16 ship?',
    content: 'PRO ships in seven packages and ELITE in eleven. MERACH also offers optional professional assembly.',
  },
  {
    key: 'q5', title: 'What does the warranty cover?',
    content: 'The frame has lifetime coverage. Moving parts, including cables, pulleys and the Smith carriage, have two years of coverage.',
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
          Dual stacks
        </Tag>
      </span>
    ),
    dataIndex: 'elite',
    width: '39%',
    render: (val) => <span className="font-medium text-black">{String(val)}</span>,
  },
];


export const Comparison = memo(function Comparison() {
  return (
    <Card surface="white" padded={false} className="mt-10 overflow-hidden border-[#D9D9D6]">
      <Table columns={compareColumns} dataSource={COMPARE_ROWS} rowKey="id" striped />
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
          <div className="mt-0.5 text-xs text-[#5F646A]">{item.value}</div>
        </Card>
      ))}
    </div>
  );
});

const firstFaq = ['q1'];
export const SpecsAndFAQ = memo(function SpecsAndFAQ() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 mt-8">
      <Card surface="white" className="self-start border-[#D9D9D6]">
        <Descriptions className="p16-spec-table" title="Technical specifications" items={SPEC_ITEMS} columns={1} bordered />
      </Card>
      <Collapse items={FAQ_ITEMS} defaultActiveKeys={firstFaq} accordion />
    </div>
  );
});

const verifiedBadge = <Tag intent="success" size="sm">Verified</Tag>;

export const ReviewCards = memo(function ReviewCards() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mt-6">
      {REVIEWS.map(({ author, rating, date, body, verified, url }) => (
        <Card key={author} surface="white" hoverable className="border-[#D9D9D6]">
          <Comment author={author} rating={rating} ratingLabel={`${rating} out of 5 stars`} badge={verified ? verifiedBadge : undefined} datetime={date}
            content={<a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Read the full review by ${author}`} className="hover:underline">{body}</a>} />
        </Card>
      ))}
    </div>
  );
});
