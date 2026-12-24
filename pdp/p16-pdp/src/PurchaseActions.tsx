import { Button } from '@/components/merach-ui';
import { formatMoney } from './pricing';
import type { ReactNode } from 'react';
import type { useStickyCTA } from './purchase';

export function PurchaseActions({ onCart, onBuy }: { onCart: () => void; onBuy: () => void }) {
  return <div className="purchase-actions">
    <Button variant="outline" className="shrink-0" onClick={onCart}>Add to cart</Button>
    <Button variant="primary" className="shrink-0" onClick={onBuy}>Buy now</Button>
  </div>;
}

export function PurchaseBar({ plan, model, description, price, discount, children, sticky }: {
  plan: 'plan1' | 'plan2';
  model: string;
  description: string;
  price: number;
  discount: number;
  children: ReactNode;
  sticky: ReturnType<typeof useStickyCTA>['sticky'];
}) {
  return <div {...sticky} data-sticky-bar={plan} className={plan === 'plan1' ? 'p1-sticky' : 'bg-white'}>
    <div className="purchase-bar">
      <div className="purchase-model"><strong>{model}</strong><span>{description}</span></div>
      <div className="purchase-summary">
        <span>Subtotal · Before coupon</span>
        <div className="purchase-price">
          <strong>{formatMoney(price)}</strong>
          <span className="purchase-saving">Save ${discount} with code</span>
        </div>
      </div>
      {children}
    </div>
  </div>;
}
