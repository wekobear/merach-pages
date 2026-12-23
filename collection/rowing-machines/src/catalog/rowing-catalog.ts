import { publicAsset } from '../public-asset';
import collection from '@/data/collection.json';
import sourceDetails from '@/data/rowing-details.json';

type Rower = (typeof collection.groups)[number]['products'][number];
type Category = 'air' | 'water' | 'magnetic';

export interface RowerVariant {
  id: string;
  title: string;
  price: number;
  available: boolean;
}

interface RowerDetails {
  variants: RowerVariant[];
  capacityLb: number | null;
  features: string[];
  highlights: string[];
  purposes: string[];
  muscles: string[];
  rating: number | null;
  reviews: number | null;
}

export interface CatalogProduct extends Rower {
  category: Category;
  details?: RowerDetails;
}

export type FilterKey = 'purpose' | 'muscle' | 'category' | 'capacity' | 'price';
export type CatalogFilters = Record<FilterKey, string[]>;

const details: Record<string, RowerDetails> = sourceDetails;
const categories: Record<string, Category> = {
  'Water Resistance Rower': 'water',
  'Air Resistance Rower': 'air',
  'Magnetic Resistance Rower': 'magnetic',
};

export const categoryNames: Record<Category, string> = { air: 'Air', water: 'Water', magnetic: 'Magnetic' };
export const categoryTabs = [
  { key: 'all', label: 'All' },
  ...Object.entries(categoryNames).map(([key, label]) => ({ key, label })),
];

export const products: CatalogProduct[] = collection.groups.flatMap(group => group.products.map(product => ({
  ...product,
  image: publicAsset(product.image),
  category: categories[group.title],
  details: details[product.href],
})));

export const productsByHref = new Map(products.map(product => [product.href, product]));

export const emptyFilters: CatalogFilters = { purpose: [], muscle: [], category: [], capacity: [], price: [] };
export const wholeNumber = new Intl.NumberFormat('en-US');

type FilterOption = { key: string; label: string; matches: (product: CatalogProduct) => boolean };
type FilterGroup = { key: FilterKey; title: string; options: FilterOption[] };

function detailOptions(field: 'purposes' | 'muscles'): FilterOption[] {
  const values = [...new Set(products.flatMap(product => product.details?.[field] ?? []))].sort();
  return values.map(value => ({
    key: value,
    label: value,
    matches: product => product.details?.[field].includes(value) ?? false,
  }));
}

function rangeOption(
  key: string, label: string, value: (product: CatalogProduct) => number | null, minimum: number, maximum = Infinity,
): FilterOption {
  return { key, label, matches: product => {
    const amount = value(product);
    return amount !== null && amount >= minimum && amount < maximum;
  } };
}

const capacity = (product: CatalogProduct) => product.details?.capacityLb ?? null;
const price = (product: CatalogProduct) => Number(product.price);

export const filterGroups: FilterGroup[] = [
  { key: 'purpose', title: 'Workout Purpose', options: detailOptions('purposes') },
  { key: 'muscle', title: 'Muscle Focus', options: detailOptions('muscles') },
  {
    key: 'category',
    title: 'Category',
    options: Object.entries(categoryNames).map(([key, label]) => ({
      key, label: label + ' rowers', matches: product => product.category === key,
    })),
  },
  {
    key: 'capacity',
    title: 'Weight Capacity',
    options: [
      rangeOption('under-300', 'Under 300 lb', capacity, 0, 300),
      rangeOption('300-349', '300–349 lb', capacity, 300, 350),
      rangeOption('350-399', '350–399 lb', capacity, 350, 400),
      rangeOption('400-up', '400 lb and up', capacity, 400),
    ].filter(option => products.some(option.matches)),
  },
  {
    key: 'price',
    title: 'Price',
    options: [
      rangeOption('under-300', 'Under $300', price, 0, 300),
      rangeOption('300-499', '$300–$499.99', price, 300, 500),
      rangeOption('500-up', '$500 and up', price, 500),
    ],
  },
];

export function matchingProducts(filters: CatalogFilters) {
  return products.filter(product => filterGroups.every(({ key, options }) =>
    filters[key].length === 0 || options.some(option => filters[key].includes(option.key) && option.matches(product)),
  ));
}

export function filtersFromUrl(url: URL): CatalogFilters {
  const filters = { ...emptyFilters };
  for (const { key, options } of filterGroups) {
    filters[key] = [...new Set(url.searchParams.getAll(key))].filter(value => options.some(option => option.key === value));
  }
  return filters;
}

export function writeFilterParams(url: URL, filters: CatalogFilters) {
  for (const { key } of filterGroups) {
    url.searchParams.delete(key);
    for (const value of filters[key]) url.searchParams.append(key, value);
  }
}
