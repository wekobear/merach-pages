const collectionRoot = import.meta.env.BASE_URL === '/'
  ? '/collections/rowing-machines/'
  : import.meta.env.BASE_URL;

export const collectionRoutes = {
  1: collectionRoot + 'scheme-1/',
  2: collectionRoot,
} as const;

export type CollectionScheme = keyof typeof collectionRoutes;

export function usesIconHighlights(search: string) {
  return new URLSearchParams(search).get('highlights') === 'icons';
}
