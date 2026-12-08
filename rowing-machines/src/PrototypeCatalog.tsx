import { publicAsset } from './public-asset';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Bookmark, ListFilter, X } from 'lucide-react';
import { Button, Card, Checkbox, Collapse, Dialog, Drawer, Empty, Image, Tabs } from '@/components/merach-ui';
import {
  categoryTabs, emptyFilters, filterGroups, filtersFromUrl, matchingProducts, products, productsByHref, writeFilterParams,
  type CatalogFilters, type FilterKey,
} from './catalog/rowing-catalog';
import { usesIconHighlights } from './collection-routes';
import { RowerProduct } from './catalog/RowerProduct';
import { comparisonLimit, RowerComparison } from './catalog/RowerComparison';
import './prototype-catalog.css';

const favoriteStorageKey = 'merach-rowers-saved-v1';
const resistanceHelp = [
  { key: 'air', title: 'Air resistance', description: 'A fan creates more resistance as you pull faster.' },
  { key: 'water', title: 'Water resistance', description: 'A paddle moves through water with each stroke.' },
  { key: 'magnetic', title: 'Magnetic resistance', description: 'Adjust the resistance level using magnets instead of water.' },
];

function getSavedProducts() {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(favoriteStorageKey) ?? '[]');
    return Array.isArray(value) ? products.filter(product => value.includes(product.href)).map(product => product.href) : [];
  } catch {
    return [];
  }
}

interface FilterOptionsProps {
  filters: CatalogFilters;
  onToggle: (key: FilterKey, value: string) => void;
}

function FilterOptions({ filters, onToggle }: FilterOptionsProps) {
  return (
    <Collapse
      className="rower-filter-options"
      items={filterGroups.map(({ key, title, options }) => ({
        key,
        title: filters[key].length ? title + ' (' + filters[key].length + ')' : title,
        content: (
          <div className="rower-filter-choices" role="group" aria-label={title}>
            {options.map(option => (
              <Checkbox
                className="rower-filter-option"
                key={option.key}
                checked={filters[key].includes(option.key)}
                onChange={() => onToggle(key, option.key)}
              >
                {option.label}
              </Checkbox>
            ))}
            {!options.length && <p className="rower-filter-unavailable">No options available</p>}
          </div>
        ),
      }))}
    />
  );
}

function RowerHelpCard({ onOpen }: { onOpen: () => void }) {
  return (
    <Card className="rower-help-card" surface="warm" padded={false}>
      <div className="rower-guide-media" aria-hidden="true">
        <Image src={publicAsset('assets/rowing/collection-guide.webp')} alt="" height="100%" radius="none" />
      </div>
      <div className="rower-help-content">
        <h3>Find your rower</h3>
        <p>Explore what makes each resistance type different and narrow your search.</p>
        <Button className="rower-help-action" variant="primary" onClick={onOpen} iconRight={<ArrowRight aria-hidden="true" />}>
          Help Me Choose
        </Button>
      </div>
    </Card>
  );
}

export function PrototypeCatalog() {
  const iconHighlights = usesIconHighlights(window.location.search);
  const [filters, setFilters] = useState(() => filtersFromUrl(new URL(window.location.href)));
  const [saved, setSaved] = useState(getSavedProducts);
  const [savedOnly, setSavedOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparison, setComparison] = useState<string[]>([]);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);
  const trayItemsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const restore = () => setFilters(filtersFromUrl(new URL(window.location.href)));
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(favoriteStorageKey, JSON.stringify(saved));
    } catch {
      // Keep the visible selection usable when storage is unavailable.
    }
  }, [saved]);

  const visible = matchingProducts(filters).filter(product => !savedOnly || saved.includes(product.href));
  const choices = filterGroups.reduce((count, { key }) => count + filters[key].length, 0);
  const hasCombinedCategories = filters.category.length > 1;
  const selectedTab = hasCombinedCategories ? 'multiple' : filters.category[0] ?? 'all';
  const tabs = hasCombinedCategories ? [...categoryTabs, {
    key: 'multiple',
    label: (
      <span>
        Selected ({filters.category.length})
        <span className="sr-only">: {categoryTabs.filter(tab => filters.category.includes(tab.key)).map(tab => tab.label).join(', ')}</span>
      </span>
    ),
  }] : categoryTabs;
  const compared = comparison.flatMap(href => productsByHref.get(href) ?? []);
  const resultLabel = visible.length + (visible.length === 1 ? ' rower' : ' rowers');

  function applyFilters(next: CatalogFilters) {
    const url = new URL(window.location.href);
    const previous = url.href;
    writeFilterParams(url, next);
    if (url.href !== previous) window.history.pushState(null, '', url);
    setFilters(next);
  }

  function toggleFilter(key: FilterKey, value: string) {
    const selected = filters[key];
    applyFilters({
      ...filters,
      [key]: selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value],
    });
  }

  function applyGuide(category: string) {
    setSavedOnly(false);
    applyFilters({ ...emptyFilters, category: [category] });
    setHelpOpen(false);
    requestAnimationFrame(() => {
      const categories = categoriesRef.current;
      categories?.scrollIntoView({ behavior: 'instant', block: 'start', inline: 'nearest' });
      categories?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
    });
  }

  const toggleSave = useCallback((href: string) => {
    setSaved(previous => previous.includes(href) ? previous.filter(item => item !== href) : [...previous, href]);
    if (savedOnly) requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: true }));
  }, [savedOnly]);

  function removeComparison(href: string) {
    setComparison(previous => previous.filter(item => item !== href));
  }

  function removeFromTray(href: string, index: number) {
    removeComparison(href);
    requestAnimationFrame(() => {
      const buttons = trayItemsRef.current?.querySelectorAll('button');
      const next = buttons?.[index] ?? buttons?.[index - 1] ?? resultRef.current;
      next?.focus({ preventScroll: true });
    });
  }

  function addComparison(href: string) {
    setComparison(previous => previous.length < comparisonLimit && !previous.includes(href) ? [...previous, href] : previous);
  }

  const toggleComparison = useCallback((href: string) => {
    setComparison(previous => {
      if (previous.includes(href)) return previous.filter(item => item !== href);
      return previous.length < comparisonLimit ? [...previous, href] : previous;
    });
  }, []);

  function closeComparison() {
    setCompareOpen(false);
    if (comparison.length === 0) requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="rower-catalog page-width" id="rowing-catalog">
      <div ref={categoriesRef} className="rower-category-anchor">
        <Tabs
          className={hasCombinedCategories ? 'rower-category-tabs rower-category-tabs--combined' : 'rower-category-tabs'}
          ariaLabel="Rowing machine categories"
          items={tabs}
          value={selectedTab}
          onChange={key => {
            if (key !== 'multiple') applyFilters({ ...filters, category: key === 'all' ? [] : [key] });
          }}
        />
      </div>
      <div className="rower-catalog-layout">
        <aside className="rower-filter-sidebar" aria-label="Filter rowers">
          <div className="rower-filter-heading">
            <h3><ListFilter size={18} aria-hidden="true" />Filter by</h3>
          </div>
          <FilterOptions filters={filters} onToggle={toggleFilter} />
          {choices > 0 && <Button variant="ghost" className="rower-filter-reset" onClick={() => applyFilters(emptyFilters)}>Reset filters</Button>}
        </aside>
        <div className="rower-results">
          <div className="rower-toolbar">
            <p ref={resultRef} className="rower-result-count" tabIndex={-1} role="status">{resultLabel}</p>
            <Button
              variant="outline"
              className="rower-open-filters"
              icon={<ListFilter size={16} aria-hidden="true" />}
              onClick={() => setDrawerOpen(true)}
            >
              {choices > 0 ? 'Filters (' + choices + ')' : 'Filters'}
            </Button>
            <Button
              variant={savedOnly ? 'primary' : 'outline'}
              className="rower-saved-toggle"
              icon={<Bookmark size={16} aria-hidden="true" />}
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly(previous => !previous)}
            >
              Saved{saved.length > 0 ? ' (' + saved.length + ')' : ''}
            </Button>
          </div>
          {visible.length ? (
            <div className="rower-product-grid">
              {!savedOnly && <RowerHelpCard onOpen={() => setHelpOpen(true)} />}
              {visible.map(product => (
                <RowerProduct
                  key={product.href}
                  product={product}
                  iconHighlights={iconHighlights}
                  saved={saved.includes(product.href)}
                  compared={comparison.includes(product.href)}
                  compareDisabled={comparison.length >= comparisonLimit && !comparison.includes(product.href)}
                  onSave={toggleSave}
                  onCompare={toggleComparison}
                />
              ))}
            </div>
          ) : (
            <Empty
              className="rower-catalog-empty"
              status="search"
              title={savedOnly && !saved.length ? 'No saved rowers yet' : 'No rowers match your filters'}
              description={savedOnly && !saved.length ? 'Use the bookmark on a rower to save it here.' : 'Reset filters to browse all rowers.'}
              action={<Button variant="primary" onClick={() => {
                setSavedOnly(false);
                applyFilters(emptyFilters);
                requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: true }));
              }}>{savedOnly && !saved.length ? 'Browse all rowers' : 'Reset filters'}</Button>}
            />
          )}
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filter rowers"
        side="right"
        size="min(390px, 100vw)"
        closeable={false}
        className="rower-filter-drawer"
        footer={(
          <div className="rower-filter-footer">
            <Button variant="outline" onClick={() => applyFilters(emptyFilters)} disabled={choices === 0}>Reset filters</Button>
            <Button onClick={() => setDrawerOpen(false)}>Show {resultLabel}</Button>
          </div>
        )}
      >
        <Button variant="ghost" className="rower-filter-close square-control" aria-label="Close filters" onClick={() => setDrawerOpen(false)}>
          <X size={18} aria-hidden="true" />
        </Button>
        <FilterOptions filters={filters} onToggle={toggleFilter} />
      </Drawer>

      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Help Me Choose"
        description="Choose a resistance type to see matching rowers."
        className="rower-dialog rower-help-dialog"
        confirmText="Close"
        showCancel={false}
      >
        <div className="rower-guide-choices">
          {resistanceHelp.map(option => (
            <Button variant="outline" className="rower-guide-choice" key={option.key} onClick={() => applyGuide(option.key)}>
              <span><strong>{option.title}</strong><span>{option.description}</span></span>
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
          ))}
        </div>
      </Dialog>

      {(comparison.length > 0 || compareOpen) && (
        <div className="rower-comparison-tray" role="region" aria-label="Rower comparison">
          <ul className="rower-tray-items" ref={trayItemsRef} aria-label="Selected rowers">
            {compared.map((product, index) => (
              <li key={product.href}>
                <Button variant="outline" className="rower-tray-thumbnail"
                  aria-label={`Remove ${product.label} from comparison`} title={`Remove ${product.label}`}
                  onClick={() => removeFromTray(product.href, index)}>
                  <img src={product.image} alt="" />
                  <X className="rower-tray-remove-icon" size={14} aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          <span className="rower-tray-count" role="status">{comparison.length} of {comparisonLimit} selected</span>
          <Button variant="primary" className="rower-tray-open" onClick={() => setCompareOpen(true)}>Compare ({comparison.length})</Button>
          <Button variant="ghost" className="rower-compare-clear square-control" aria-label="Clear selected rowers"
            title="Clear all selected rowers"
            onClick={() => {
              setComparison([]);
              requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: true }));
            }}>
            <X size={16} aria-hidden="true" />
          </Button>
        </div>
      )}
      {compareOpen && <RowerComparison open selected={compared} onClose={closeComparison}
        onAdd={addComparison} onRemove={removeComparison} />}
    </div>
  );
}
