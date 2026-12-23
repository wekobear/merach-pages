import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Badge, Button, Drawer, Empty, Link, Price, Select } from '@/components/merach-ui';
import { products, productsByHref, type RowerVariant } from './catalog/rowing-catalog';
import { dollars } from './catalog/product-offer';
import { StoreCartLink } from './StoreChrome';
import './collection-cart.css';

type CartProduct = { href: string; title: string; image: string };
type CartItem = { id: string; quantity: number };
type Sku = { product: CartProduct; variant: RowerVariant };
type CartPanel = { kind: 'cart' } | { kind: 'options'; product: CartProduct; variants: RowerVariant[] };
type CartContext = {
  count: number;
  openCart: (opener: HTMLElement) => void;
  startAdd: (opener: HTMLElement, product: CartProduct, variants: RowerVariant[]) => void;
};

const Context = createContext<CartContext | null>(null);
const STORAGE_KEY = 'merach-collection-cart-v1';
const SHOP_URL = 'https://merachfit.com';
const variantsFor = (href: string) => productsByHref.get(href)?.details?.variants ?? [];
const canAdd = (variant: RowerVariant) => variant.available && /^\d+$/.test(variant.id) && Number.isFinite(variant.price) && variant.price >= 0;
const skuCatalog = new Map<string, Sku>();
for (const entry of products) {
  const product = { href: entry.href, title: entry.label, image: entry.image };
  for (const variant of variantsFor(entry.href).filter(canAdd)) skuCatalog.set(variant.id, { product, variant });
}

function readCart(): CartItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(stored)) return [];
    const available = new Map<string, CartItem>();
    for (const candidate of stored) {
      if (!candidate || typeof candidate !== 'object') continue;
      const { id, quantity } = candidate as Partial<CartItem>;
      if (typeof id === 'string' && skuCatalog.has(id) && typeof quantity === 'number' && Number.isSafeInteger(quantity) && quantity > 0) {
        available.set(id, { id, quantity });
      }
    }
    return [...available.values()];
  } catch {
    return [];
  }
}

function optionName(variant: RowerVariant) {
  return variant.title.trim() && variant.title.trim().toLowerCase() !== 'default title' ? variant.title.trim() : '';
}

export function CollectionCartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(readCart);
  const [panel, setPanel] = useState<CartPanel | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const closeControl = useRef<HTMLDivElement>(null);
  const panelKind = panel?.kind;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* The cart still works for this visit. */ }
  }, [items]);

  useLayoutEffect(() => {
    if (panelKind) closeControl.current?.querySelector('button')?.focus();
  }, [panelKind]);

  function selectPanel(opener: HTMLElement, next: CartPanel) {
    // Pointer clicks in Safari do not necessarily focus a button before the native drawer opens.
    opener.focus({ preventScroll: true });
    setSelectedId('');
    setPanel(next);
  }

  function updateQuantity(id: string, step: number) {
    if (!skuCatalog.has(id)) return;
    setItems(current => {
      const item = current.find(line => line.id === id);
      const quantity = (item?.quantity ?? 0) + step;
      if (quantity <= 0) return current.filter(line => line.id !== id);
      if (!Number.isSafeInteger(quantity)) return current;
      if (!item) return [...current, { id, quantity }];
      return current.map(line => line.id === id ? { id, quantity } : line);
    });
  }

  function changeLine(id: string, step: number, removing: boolean) {
    if (removing) closeControl.current?.querySelector('button')?.focus({ preventScroll: true });
    updateQuantity(id, step);
  }

  const lines = items.flatMap(item => {
    const sku = skuCatalog.get(item.id);
    return sku ? [{ ...sku, ...item }] : [];
  });
  const count = lines.reduce((total, line) => total + line.quantity, 0);
  const subtotalCents = lines.reduce((total, line) => total + Math.round(line.variant.price * 100) * line.quantity, 0);
  const cartHref = `${SHOP_URL}/cart/${lines.map(line => `${line.id}:${line.quantity}`).join(',')}?storefront=true`;
  const selected = panel?.kind === 'options' ? panel.variants.find(variant => variant.id === selectedId) : undefined;
  const close = () => setPanel(null);

  return (
    <Context.Provider value={{
      count,
      openCart: opener => selectPanel(opener, { kind: 'cart' }),
      startAdd: (opener, product, variants) => {
        if (variants.length === 1) {
          updateQuantity(variants[0].id, 1);
          selectPanel(opener, { kind: 'cart' });
        } else if (variants.length > 1) {
          selectPanel(opener, { kind: 'options', product, variants });
        }
      },
    }}>
      {children}
      <Drawer
        open={panel !== null}
        onClose={close}
        title={panel?.kind === 'options' ? 'Choose a configuration' : 'Your cart'}
        side="right"
        size="min(440px, 100vw)"
        className="collection-cart-drawer"
        closeable={false}
        footer={panel?.kind === 'options' ? (
          <Button block size="lg" disabled={!selected} onClick={() => {
            if (!selected) return;
            updateQuantity(selected.id, 1);
            setPanel({ kind: 'cart' });
          }}>
            Add to cart{selected && ` · ${dollars.format(selected.price)}`}
          </Button>
        ) : count > 0 ? (
          <div className="collection-cart-summary">
            <div className="collection-cart-subtotal"><span>Subtotal</span><Price price={subtotalCents / 100} symbol="$" /></div>
            <p>Open this preview cart on Merach to confirm prices and availability.</p>
            <Link className="collection-cart-shop-link" href={cartHref} underline={false}>View cart on Merach <ArrowUpRight size={17} aria-hidden /></Link>
          </div>
        ) : undefined}
      >
        <div className="collection-cart-close" ref={closeControl}>
          <Button variant="ghost" className="collection-cart-icon" aria-label={panel?.kind === 'options' ? 'Close configuration options' : 'Close cart'} onClick={close}>
            <X size={21} aria-hidden />
          </Button>
        </div>
        {panel?.kind === 'options' ? (
          <div className="collection-cart-options">
            <div className="collection-cart-option-product">
              <img className="collection-cart-photo" src={panel.product.image} alt="" />
              <p>{panel.product.title}</p>
            </div>
            <Select
              className="collection-cart-select"
              size="lg"
              label="Configuration"
              placeholder="Select an option"
              emptyText="No available configurations"
              value={selectedId}
              onChange={value => { if (typeof value === 'string') setSelectedId(value); }}
              options={panel.variants.map(variant => {
                const name = optionName(variant) || panel.product.title;
                return { value: variant.id, label: <>{name} <span className="collection-cart-option-price">· {dollars.format(variant.price)}</span></> };
              })}
            />
          </div>
        ) : (
          <>
            <p className="collection-cart-count" aria-live="polite">{count} {count === 1 ? 'item' : 'items'}</p>
            {count === 0 ? (
              <Empty
                image={<ShoppingBag size={28} strokeWidth={1.6} />}
                title="Your cart is empty"
                description="Add a rowing machine to see it here."
                action={<Button variant="outline" size="lg" onClick={close}>Keep browsing</Button>}
              />
            ) : (
              <ul className="collection-cart-lines">
                {lines.map(({ product, variant, id, quantity }) => {
                  const option = optionName(variant);
                  const label = option ? `${product.title}, ${option}` : product.title;
                  return (
                    <li key={id} className="collection-cart-line">
                      <Link className="collection-cart-product-photo" href={product.href} aria-label={product.title} underline={false}>
                        <img className="collection-cart-photo" src={product.image} alt="" />
                      </Link>
                      <div className="collection-cart-line-main">
                        <h3>{product.title}</h3>
                        {option && <p>{option}</p>}
                        <Price price={variant.price} symbol="$" size="sm" />
                        <div className="collection-cart-line-actions">
                          <div className="collection-cart-quantity" role="group" aria-label={`Quantity for ${label}`}>
                            <Button variant="ghost" className="collection-cart-icon" aria-label={`Decrease quantity of ${label}`} onClick={() => changeLine(id, -1, quantity === 1)}>
                              <Minus size={15} aria-hidden />
                            </Button>
                            <span>{quantity}</span>
                            <Button variant="ghost" className="collection-cart-icon" aria-label={`Increase quantity of ${label}`} onClick={() => changeLine(id, 1, false)}>
                              <Plus size={15} aria-hidden />
                            </Button>
                          </div>
                          <Button variant="ghost" className="collection-cart-remove" aria-label={`Remove ${label}`} onClick={() => changeLine(id, -quantity, true)}>Remove</Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </Drawer>
    </Context.Provider>
  );
}

export function CollectionCartTrigger() {
  const cart = useContext(Context);
  if (!cart) return <StoreCartLink />;
  const count = cart.count;
  return (
    <Button className="square-control collection-cart-trigger" variant="ghost" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`} aria-haspopup="dialog" onClick={event => cart.openCart(event.currentTarget)}>
      <ShoppingBag aria-hidden />
      {count > 0 && <span className="collection-cart-badge" aria-hidden><Badge value={count} intent="default" /></span>}
    </Button>
  );
}

export function AddToCollectionCart({ href, title, image }: CartProduct) {
  const cart = useContext(Context);
  const known = variantsFor(href);
  const available = known.filter(variant => canAdd(variant) && skuCatalog.has(variant.id));
  if (!cart || available.length === 0) {
    const soldOut = known.length > 0 && known.every(variant => !variant.available);
    return (
      <div className="collection-cart-unavailable">
        {soldOut && <span>Sold out</span>}
        <Link className="collection-cart-product-link" href={href} aria-label={`${soldOut ? 'View' : 'Check availability of'} ${title} on Merach`}>
          {soldOut ? 'View product' : 'Check availability'}
        </Link>
      </div>
    );
  }
  return (
    <Button className="collection-cart-add" block aria-haspopup="dialog" aria-label={`Add to cart — ${title}`} onClick={event => cart.startAdd(event.currentTarget, { href, title, image }, available)}>
      Add to cart
    </Button>
  );
}
