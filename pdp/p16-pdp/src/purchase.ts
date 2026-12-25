import { useCallback, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import type { VariantKey } from './data';
import { selectedAccessories, type AccessoryChoice, type AccessorySelection } from './accessories';

export interface PlanProps {
  planSwitcher: ReactNode;
  onSubtotal: (text: string) => void;
  onReady: (root: HTMLElement) => void;
}

export function usePurchaseFeedback() {
  const [toast, setToast] = useState<{ open: boolean; title: string; desc?: string }>({ open: false, title: '' });
  const trigger = useRef<HTMLElement | null>(null);
  const triggerToast = useCallback((title: string, desc?: string) => {
    trigger.current = document.activeElement as HTMLElement;
    setToast({ open: true, title, desc });
  }, []);
  const closeToast = useCallback(() => {
    if (document.activeElement?.closest('.purchase-toast')) trigger.current?.focus();
    setToast(previous => ({ ...previous, open: false }));
  }, []);

  return { toast, triggerToast, closeToast };
}

export function useSetup() {
  const [variant, setVariant] = useState<VariantKey>('pro');
  const [machineCount, setMachineCount] = useState(0);
  const accessories = useAccessorySelection();
  return { variant, setVariant, machineCount, setMachineCount, ...accessories };
}

export function useAccessorySelection(initial: AccessorySelection = {}) {
  const [selectedAcc, setSelectedAcc] = useState(initial);
  const selectedItems = selectedAccessories(selectedAcc);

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

  return { selectedAcc, setSelectedAcc, selectedItems, selectAccessories, configureAccessory };
}

// A hidden bar stays measurable. Its full border box already includes the safe area.
export function useStickyCTA(onReady: PlanProps['onReady']) {
  const atcRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [fullyVisible, setFullyVisible] = useState(false);
  const [barFocused, setBarFocused] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState('');

  useLayoutEffect(() => {
    const cta = atcRef.current;
    const bar = barRef.current;
    const page = bar?.closest<HTMLElement>('[data-pdp]');
    if (!page || !cta || !bar) return;
    const sections = [...page.querySelectorAll<HTMLElement>('[data-anchor]')];
    const latestFirst = [...sections].reverse();
    const root = document.documentElement;
    let observer: IntersectionObserver;
    let anchors: IntersectionObserver;
    let dimensions = '';

    function measure() {
      if (!page || !cta || !bar) return;
      const bottom = bar.offsetHeight;
      const key = [bottom, window.innerHeight, page.offsetHeight].join('/');
      if (key === dimensions) return;
      dimensions = key;
      root.style.setProperty('--purchase-height', bottom + 'px');
      observer?.disconnect();
      observer = new IntersectionObserver(([entry]) => {
        setFullyVisible(entry.isIntersecting && entry.intersectionRatio === 1);
      }, { threshold: 1, rootMargin: `0px 0px -${bottom}px 0px` });
      observer.observe(cta);

      // Track all section starts above the viewport edge, including instant jumps over whole sections.
      anchors?.disconnect();
      const passed = new Set<Element>();
      anchors = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) passed.add(entry.target);
          else passed.delete(entry.target);
        }
        const current = latestFirst.find(section => passed.has(section)) ?? sections[0];
        setActiveAnchor(current?.id ?? '');
      }, { rootMargin: `${page.offsetHeight}px 0px ${8 - window.innerHeight}px 0px` });
      sections.forEach(section => anchors.observe(section));
    }

    const sizes = new ResizeObserver(measure);
    sizes.observe(bar, { box: 'border-box' });
    sizes.observe(page, { box: 'border-box' });
    window.addEventListener('resize', measure);
    measure();
    onReady(page);
    const target = document.getElementById(location.hash.slice(1));
    if (target && page.contains(target)) target.scrollIntoView({ behavior: 'instant' });
    return () => {
      sizes.disconnect();
      window.removeEventListener('resize', measure);
      observer.disconnect();
      anchors.disconnect();
      root.style.removeProperty('--purchase-height');
    };
  }, [onReady]);

  return {
    atcRef, activeAnchor,
    sticky: {
      ref: barRef,
      inert: fullyVisible && !barFocused,
      onFocus: () => setBarFocused(true),
      onBlur: (event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setBarFocused(false);
      },
    },
  };
}
