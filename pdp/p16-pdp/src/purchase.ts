import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { accessoryOption, ADDON_CATALOG } from './data';
import type { AccessoryChoice, AccessorySelection } from './PackageBuilder';

export interface PlanProps {
  planSwitcher: ReactNode;
}

export function usePurchaseFeedback() {
  const [toast, setToast] = useState<{ open: boolean; title: string; desc?: string }>({ open: false, title: '' });
  const triggerToast = useCallback((title: string, desc?: string) => setToast({ open: true, title, desc }), []);
  const closeToast = useCallback(() => setToast((toast) => ({ ...toast, open: false })), []);

  return { toast, triggerToast, closeToast };
}

export function useAccessorySelection() {
  const [selectedAcc, setSelectedAcc] = useState<AccessorySelection>({});
  const selectedItems = ADDON_CATALOG.flatMap(item => {
    const choice = selectedAcc[item.id];
    if (!choice) return [];
    const { price, note } = accessoryOption(item, choice.skuId);
    return [{ item, price, note, quantity: choice.quantity }];
  });

  function selectAccessories(ids: string[], enabled: boolean) {
    setSelectedAcc(previous => {
      const next = { ...previous };
      for (const id of ids) {
        if (enabled) next[id] ??= { skuId: id, quantity: 1 };
        else delete next[id];
      }
      return next;
    });
  }

  function configureAccessory(id: string, change: Partial<AccessoryChoice>) {
    setSelectedAcc(previous => {
      const choice = previous[id];
      return choice ? { ...previous, [id]: { ...choice, ...change } } : previous;
    });
  }

  return { selectedAcc, selectedItems, selectAccessories, configureAccessory };
}

// Keep purchase actions within reach, except when the inline pair is already visible.
export function useStickyCTA() {
  const atcRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(true);
  useLayoutEffect(() => {
    const cta = atcRef.current;
    if (!cta) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowSticky(!entry.isIntersecting);
    });
    observer.observe(cta);
    return () => observer.disconnect();
  }, []);
  return { atcRef, showSticky };
}
