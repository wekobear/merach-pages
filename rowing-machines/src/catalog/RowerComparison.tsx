import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button, Dialog, Link, Select } from '@/components/merach-ui';
import { RowerImage, RowerPrice, RowerRating } from './RowerDetails';
import { categoryNames, products, wholeNumber, type CatalogProduct } from './rowing-catalog';
import './rower-comparison.css';

export const comparisonLimit = 3;
const unavailable = 'Not listed';
const specifications: { label: string; value: (product: CatalogProduct) => ReactNode }[] = [
  { label: 'Price', value: product => <RowerPrice product={product} /> },
  { label: 'Category', value: product => categoryNames[product.category] },
  {
    label: 'Weight capacity',
    value: product => product.details?.capacityLb == null ? unavailable : wholeNumber.format(product.details.capacityLb) + ' lb',
  },
  { label: 'Workout purpose', value: product => product.details?.purposes.join(', ') || unavailable },
  { label: 'Muscle focus', value: product => product.details?.muscles.join(', ') || unavailable },
  {
    label: 'Features',
    value: product => product.details?.features.length
      ? <ul>{product.details.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
      : unavailable,
  },
  {
    label: 'Customer rating',
    value: product => product.details?.rating != null && product.details.reviews
      ? <RowerRating product={product} />
      : unavailable,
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
  const options = products
    .filter(product => selected.every(rower => rower.href !== product.href))
    .map(product => ({ value: product.href, label: product.label }));

  return (
    <Dialog open={open} onClose={onClose} title="Compare rowers" confirmText="Done" showCancel={false}
      className="rower-dialog rower-comparison-dialog">
      <div className="rower-comparison-tools">
        {selected.length < comparisonLimit ? (
          <Select
            className="rower-comparison-select"
            options={options}
            value=""
            onChange={value => { if (typeof value === 'string') onAdd(value); }}
            placeholder="Add a rower"
            size="lg"
          />
        ) : <p>{comparisonLimit} rowers selected. Remove one to add another.</p>}
      </div>
      {selected.length > 0 ? (
        <div
          className="rower-comparison-scroll"
          role="region"
          aria-label="Rower specifications, scroll to see all selected models"
          tabIndex={0}
        >
          <table className="rower-comparison-table">
            <caption className="sr-only">Rower specifications</caption>
            <thead>
              <tr>
                <th scope="col">Model</th>
                {selected.map(product => (
                  <th scope="col" key={product.href}>
                    <Link className="rower-compared-product" href={product.href} underline={false}>
                      <RowerImage product={product} />
                      <span>{product.label}</span>
                    </Link>
                    <Button
                      variant="ghost"
                      className="rower-comparison-remove square-control"
                      aria-label={'Remove ' + product.label + ' from comparison'}
                      onClick={() => onRemove(product.href)}
                    >
                      <X size={16} aria-hidden="true" />
                    </Button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {specifications.map(({ label, value }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {selected.map(product => <td key={product.href}>{value(product)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="rower-comparison-empty">Add a rower to start comparing.</p>}
    </Dialog>
  );
}
