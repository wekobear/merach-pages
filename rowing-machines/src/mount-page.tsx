import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

export function mountPage(Page: ComponentType) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode><Page /></StrictMode>,
  );
}
