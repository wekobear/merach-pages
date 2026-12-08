import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Check, Minus, X } from 'lucide-react';
import { Button, Dialog, Link, Select, Table, type MerachTableColumn } from '@/components/merach-ui';
import { RowerImage, RowerPrice, RowerRating } from './RowerDetails';
import { categoryNames, products, wholeNumber, type CatalogProduct } from './rowing-catalog';
import './rower-comparison.css';

export const comparisonLimit = 3;

type ComparisonRow = {
  label: string;
  value: (product: CatalogProduct) => ReactNode;
  section?: boolean;
};

const notListed = <span className="comparison-missing"><Minus size={16} aria-hidden="true" /><span className="sr-only">Not listed</span></span>;
const listed = <span className="comparison-listed"><Check size={20} strokeWidth={2.5} aria-hidden="true" /><span className="sr-only">Listed</span></span>;

const specifications: ComparisonRow[] = [
  { label: 'Price', value: product => <RowerPrice product={product} size="md" tone="default" /> },
  { label: 'Category', value: product => categoryNames[product.category] },
  {
    label: 'Weight capacity',
    value: product => product.details?.capacityLb == null ? notListed : wholeNumber.format(product.details.capacityLb) + ' lb',
  },
  { label: 'Workout purpose', value: product => product.details?.purposes.join(', ') || notListed },
  { label: 'Muscle focus', value: product => product.details?.muscles.join(', ') || notListed },
  {
    label: 'Customer rating',
    value: product => product.details?.rating != null && product.details.reviews
      ? <RowerRating product={product} />
      : notListed,
  },
];

interface RowerComparisonProps {
  open: boolean;
  selected: CatalogProduct[];
  onClose: () => void;
  onAdd: (href: string) => void;
  onRemove: (href: string) => void;
}

export function RowerComparison({ open, selected, onClose, onAdd, onRemove }: RowerComparisonProps) {
  const tools = useRef<HTMLDivElement>(null);
  const atLimit = selected.length >= comparisonLimit;
  const options = products
    .filter(product => !selected.some(rower => rower.href === product.href))
    .map(product => ({ value: product.href, label: product.label }));

  // The catalog lists confirmed features only. An unlisted feature is unknown.
  const features = [...new Set(selected.flatMap(product => product.details?.features ?? []))];
  const featureRows: ComparisonRow[] = features.map(label => ({
    label,
    value: product => product.details?.features.includes(label) ? listed : notListed,
  }));
  const rows = features.length
    ? [...featureRows, { label: 'Specifications', section: true, value: () => null }, ...specifications]
    : specifications;

  const columns: MerachTableColumn<ComparisonRow>[] = [
    {
      key: 'label',
      title: (
        <>
          {features.length ? 'Features' : 'Specifications'}
          <span className="comparison-key">
            {features.length > 0 && <span><Check size={14} className="comparison-listed" aria-hidden="true" />Listed</span>}
            <span><Minus size={14} aria-hidden="true" />Not listed</span>
          </span>
        </>
      ),
      render: (_, row) => <span className={row.section ? 'comparison-section' : undefined}>{row.label}</span>,
    },
    ...selected.map(product => ({
      key: product.href,
      align: 'center' as const,
      title: (
        <div className="comparison-model">
          <Link className="rower-compared-product" href={product.href} aria-label={product.label} underline={false}>
            <RowerImage product={product} />
            <span className="comparison-model-name">{product.model}</span>
            <span className="comparison-model-description">{product.label.slice(product.model.length).trim()}</span>
          </Link>
          <Button className="rower-comparison-remove" variant="ghost" size="sm"
            aria-label={'Remove ' + product.label + ' from comparison'}
            onClick={() => {
              onRemove(product.href);
              requestAnimationFrame(() => tools.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus({ preventScroll: true }));
            }}>Remove</Button>
        </div>
      ),
      render: (_: unknown, row: ComparisonRow) => row.section ? null : (
        <><span className="sr-only">{row.label}. </span>{row.value(product)}</>
      ),
    })),
  ];

  return (
    <Dialog open={open} onClose={onClose} title="Compare rowers" confirmText="Done" showCancel={false}
      className="rower-dialog rower-comparison-dialog">
      <div ref={tools} className="rower-comparison-tools">
        <Button className="comparison-close" variant="outline" aria-label="Close comparison" onClick={onClose}>
          <X size={21} strokeWidth={1.75} aria-hidden="true" />
        </Button>
        {atLimit ? <p className="comparison-limit" role="status">{selected.length} of {comparisonLimit} selected</p> : (
          <Select className="rower-comparison-select" options={options} value="" placeholder="Add a rower" size="lg"
            onChange={value => {
              if (typeof value !== 'string') return;
              onAdd(value);
              if (selected.length + 1 === comparisonLimit) {
                requestAnimationFrame(() => tools.current?.querySelector<HTMLButtonElement>('.comparison-close')?.focus({ preventScroll: true }));
              }
            }} />
        )}
      </div>
      {selected.length ? (
        <div className="rower-comparison-scroll" role="region" aria-label="Rower specifications" tabIndex={0}
          style={{ '--model-count': selected.length } as CSSProperties}>
          <Table className="rower-comparison-table" columns={columns} dataSource={rows} rowKey="label" />
        </div>
      ) : <p className="rower-comparison-empty">Add a rower to start comparing.</p>}
    </Dialog>
  );
}
