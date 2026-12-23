import { publicAsset } from './public-asset';
// The mobile design crops a 115vw image inside the full-width banner.
export const catalogHero = {
  fallback: publicAsset('assets/rowing/collection-lifestyle.webp'),
  type: 'image/avif',
  sizes: '(max-width: 767px) 115vw, 100vw',
  srcSet: [480, 960, 1440, 1920]
    .map(width => publicAsset(`assets/rowing/collection-lifestyle-${width}.avif`) + ` ${width}w`).join(', '),
};

export function preloadCatalogHero() {
  const hint = document.createElement('link');
  hint.rel = 'preload';
  hint.as = 'image';
  hint.type = catalogHero.type;
  hint.imageSizes = catalogHero.sizes;
  hint.imageSrcset = catalogHero.srcSet;
  // The route is ready. Give the banner priority over nearby product thumbnails.
  hint.fetchPriority = 'high';
  document.head.append(hint);
}
