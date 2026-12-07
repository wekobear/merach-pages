import { Tag } from '@/components/merach-ui';
import { isDiscountTag } from './product-offer';

export function ProductTag({ label }: { label: string }) {
  const discount = isDiscountTag(label);
  const clearance = label === 'Clearance';
  return (
    <Tag
      size="sm"
      intent={discount || clearance ? 'danger' : 'default'}
      variant={discount ? 'solid' : 'outline'}
      className={clearance ? 'product-badge-clearance' : discount ? undefined : 'product-badge-status'}
    >
      {label}
    </Tag>
  );
}
