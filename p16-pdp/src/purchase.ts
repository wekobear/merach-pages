import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PROMO_CODE, stickyVisible } from './pricing.ts';

export interface PlanProps {
  planSwitcher: ReactNode;
}

export function usePurchaseFeedback() {
  const [toast, setToast] = useState<{ open: boolean; title: string; desc?: string }>({ open: false, title: '' });
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  const triggerToast = useCallback((title: string, desc?: string) => setToast({ open: true, title, desc }), []);
  const closeToast = useCallback(() => setToast((toast) => ({ ...toast, open: false })), []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      triggerToast(`Code ${PROMO_CODE} copied`, 'Apply at checkout for an extra $150 off.');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      triggerToast('Copy unavailable', `Enter ${PROMO_CODE} at checkout for an extra $150 off.`);
    }
  }

  return { toast, copied, triggerToast, closeToast, handleCopyCode };
}

export function useStickyCTA() {
  const atcRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useLayoutEffect(() => {
    const cta = atcRef.current;
    if (!cta) return;
    setShowSticky(false);
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      // Keep any CTA below the fold inside the root, even across instant scroll jumps.
      const bottomMargin = document.documentElement.scrollHeight;
      const current = new IntersectionObserver(([entry]) => {
        if (observer === current && entry.rootBounds) {
          setShowSticky(stickyVisible(entry.boundingClientRect.bottom, entry.rootBounds.top));
        }
      }, { rootMargin: `0px 0px ${bottomMargin}px 0px` });
      observer = current;
      current.observe(cta);
    };
    const resize = new ResizeObserver(observe);
    resize.observe(document.body);
    return () => {
      resize.disconnect();
      observer?.disconnect();
      observer = undefined;
    };
  }, []);

  return { atcRef, showSticky };
}
