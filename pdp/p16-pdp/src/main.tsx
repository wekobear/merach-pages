import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './pdp.css';
import './purchase.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
