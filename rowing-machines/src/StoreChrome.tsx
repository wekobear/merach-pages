import { publicAsset } from './public-asset';
import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Globe, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { Button, Collapse, Drawer, Link, Popover, Tag } from '@/components/merach-ui';
import nav from './data/navigation.json';
import { collectionRoutes, usesIconHighlights, type CollectionScheme } from './collection-routes';

const store = 'https://merachfit.com';
const login = store + '/customer_authentication/redirect?locale=en&region_country=US';
type MenuGroup = (typeof nav.menus)[number];

function Announcement() {
  const [index, setIndex] = useState(0);
  const switchOffer = (direction: number) => setIndex(value => (value + direction + nav.promos.length) % nav.promos.length);
  return (
    <aside className="announcement" aria-label="Offers">
      <div className="promo-wide">{nav.promos.map(item => <Link key={item.href} href={item.href} underline={false}>{item.label}</Link>)}</div>
      <div className="promo-small">
        <Button variant="ghost" className="square-control" aria-label="Previous offer" onClick={() => switchOffer(-1)}><ChevronLeft /></Button>
        <Link href={nav.promos[index].href} underline={false}>{nav.promos[index].label}</Link>
        <Button variant="ghost" className="square-control" aria-label="Next offer" onClick={() => switchOffer(1)}><ChevronRight /></Button>
      </div>
    </aside>
  );
}

function MenuLinks({ menu }: { menu: MenuGroup }) {
  const flat = menu.blocks.every(group => !group.title);
  return (
    <div className={'menu-groups' + (flat ? ' short-menu' : '')}>
      {menu.blocks.map((group, index) => <div key={group.title || index}>
        {group.title && <h3>{group.title}</h3>}
        <ul>{group.links.map(item => <li key={item.href}><Link variant="quiet" href={item.href}>{item.label}</Link></li>)}</ul>
      </div>)}
    </div>
  );
}

function MarketLinks() {
  return <ul className="market-links">{nav.countries.map(item =>
    <li key={item.href}><Link variant="quiet" href={item.href}>{item.label}</Link></li>)}</ul>;
}

function BrandLink({ href = store + '/', label = 'Merach home' }: { href?: string; label?: string }) {
  return <Link className="brand-link" href={href} aria-label={label} underline={false}>
    <img src={publicAsset('assets/logo/logo-en.svg')} width="148" height="19" alt="Merach" />
  </Link>;
}

function SchemeSwitch({ current }: { current: CollectionScheme }) {
  const highlightsQuery = usesIconHighlights(window.location.search)
    ? '?highlights=icons' : '';

  return (
    <nav className="scheme-switch" aria-label="集合页方案" lang="zh-CN">
      {([1, 2] as const).map(scheme => (
        <Link key={scheme} href={collectionRoutes[scheme] + highlightsQuery} underline={false}
          aria-current={scheme === current ? 'page' : undefined}>
          <span>方案 {scheme}</span>
        </Link>
      ))}
    </nav>
  );
}

export function StoreCartLink() {
  return <Link className="square-control" href={store + '/cart'} aria-label="Cart" underline={false}><ShoppingBag aria-hidden /></Link>;
}

export function StoreHeader({ scheme, cart = <StoreCartLink /> }: { scheme?: CollectionScheme; cart?: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileItems = nav.menus.map(menu => ({
    key: menu.label,
    title: <span>{menu.label}{menu.tag && <Tag size="sm" intent="danger" variant="solid" className="mobile-nav-tag">{menu.tag}</Tag>}</span>,
    content: <MenuLinks menu={menu} />,
  }));
  return (
    <>
      <Announcement />
      <header className="store-header">
        <div className="header-inner">
          <Button variant="ghost" className="square-control mobile-menu" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu /></Button>
          <BrandLink href="https://wekobear.github.io/merach-pages/" label="MERACH preview hub" />
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link className="sale-link" href={nav.sale.href} underline={false}>{nav.sale.label}</Link>
            {nav.menus.map(menu => (
              <Popover key={menu.label} placement="bottom" trigger="hover" panelClassName="nav-panel"
                content={<><MenuLinks menu={menu} /><div className="menu-services">{nav.services.map(s => <span key={s}>{s}</span>)}</div></>}>
                <Button variant="ghost" className="nav-button">
                  {menu.label}<ChevronDown size={12} />
                  {menu.tag && <Tag size="sm" intent="danger" variant="solid" className="nav-tag">{menu.tag}</Tag>}
                </Button>
              </Popover>
            ))}
          </nav>
          <div className="header-tools">
            <Popover className="desktop-market" placement="bottom" title="United States" panelClassName="market-panel" content={<MarketLinks />}>
              <Button className="square-control" variant="ghost" aria-label="United States, change region"><Globe /></Button>
            </Popover>
            <Link className="square-control" href={store + '/search'} aria-label="Search" underline={false}><Search /></Link>
            <Link className="square-control account-link" href={login} aria-label="Login" underline={false}><UserRound /></Link>
            {cart}
            {scheme && <SchemeSwitch current={scheme} />}
          </div>
        </div>
      </header>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" size="min(365px, 94vw)" tone="dark"
        className="mobile-drawer" title="Menu" closeable={false}>
        <Button className="square-control drawer-close" variant="outline-white" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X /></Button>
        <nav aria-label="Mobile navigation">
          <Link href={nav.sale.href} className="drawer-sale" underline={false}>{nav.sale.label}</Link>
          <Collapse accordion items={[...mobileItems, { key: 'market', title: 'United States', content: <MarketLinks /> }]} />
          <Link href={login} className="drawer-login" underline={false}><UserRound size={18} />Login</Link>
        </nav>
        <div className="menu-services">{nav.services.map(s => <span key={s}>{s}</span>)}</div>
      </Drawer>
    </>
  );
}

export function StoreFooter() {
  return (
    <footer className="store-footer">
      <div className="page-width">
        <BrandLink />
        <div className="footer-grid">
          {nav.footer.map(group => <section key={group.title}>
            <h2>{group.title}</h2>
            <ul>{group.links.map(item => <li key={item.href}><Link href={item.href} variant="quiet">{item.label}</Link></li>)}</ul>
          </section>)}
          <section><h2>Contact Us</h2>
            <p>{nav.contactLines[0]}</p>
            <p>Email: <Link variant="quiet" href="mailto:info.us@merachfit.com">info.us@merachfit.com</Link></p>
            <p>Phone: <Link variant="quiet" href="tel:+18335296620">+1 (833) 529-6620</Link></p>
            <p>Tel Service Hours:<br />Mon–Fri | 8 AM–8 PM (ET)</p>
          </section>
        </div>
        <div className="footer-social">
          {nav.social.map(item => <Link key={item.href} href={item.href} variant="quiet" aria-label={item.label}>{item.label.replace('Follow on ', '')}</Link>)}
          <span>More Store: <Link href={nav.country.href} variant="quiet">{nav.country.label}</Link></span>
        </div>
        <p className="copyright">{nav.copyright.join(' ')}</p>
      </div>
    </footer>
  );
}
