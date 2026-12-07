import './index.css';
import './collection.css';
import { preloadCatalogHero } from './collection-media';
import { collectionRoutes } from './collection-routes';

function loadPage(path: string) {
  if (path === '/' || path === collectionRoutes[2]) {
    return import('./PrototypePage').then(({ PrototypePage }) => {
      preloadCatalogHero();
      return PrototypePage;
    });
  }
  if (path === collectionRoutes[1]) {
    return import('./SeriesPage').then(module => module.SeriesPage);
  }
  return import('./CollectionPage').then(module => module.CollectionPage);
}

const path = window.location.pathname.replace(/\/+$/, '') + '/';
const [Page, { mountPage }] = await Promise.all([loadPage(path), import('./mount-page')]);
mountPage(Page);
