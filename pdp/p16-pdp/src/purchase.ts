import { useCallback, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { accessoryOption, ADDON_CATALOG } from './data';
import type { AccessoryChoice, AccessorySelection } from './PackageBuilder';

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

// A hidden bar stays measurable. Its full border box already includes the safe area.
export function useStickyCTA(onReady: PlanProps['onReady']) {
  const atcRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [fullyVisible, setFullyVisible] = useState(false);
  const [barFocused, setBarFocused] = useState(false);
  const [sectionId, setSectionId] = useState('');
  const [lastAnchor, setLastAnchor] = useState('');
  const activeAnchor = lastAnchor || sectionId;

  useLayoutEffect(() => {
    const link = barRef.current?.parentElement?.querySelector<HTMLElement>('[data-section-nav] [aria-current]');
    const strip = link?.parentElement;
    if (!link || !strip) return;
    if (link.offsetLeft < strip.scrollLeft) strip.scrollLeft = link.offsetLeft;
    else if (link.offsetLeft + link.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = link.offsetLeft + link.offsetWidth - strip.clientWidth;
    }
  }, [activeAnchor]);

  useLayoutEffect(() => {
    const cta = atcRef.current;
    const bar = barRef.current;
    const page = bar?.closest<HTMLElement>('[data-pdp]');
    if (!page || !cta || !bar) return;
    const header = page.querySelector<HTMLElement>('[data-sticky-header]');
    const nav = page.querySelector<HTMLElement>('[data-section-nav]');
    const sections = [...page.querySelectorAll<HTMLElement>('[data-anchor]')];
    const latestFirst = [...sections].reverse();
    const root = document.documentElement;
    let observer: IntersectionObserver;
    let anchors: IntersectionObserver;
    let dimensions = '';

    function measure() {
      if (!page || !cta || !bar) return;
      const headerHeight = header?.offsetHeight ?? 0;
      const top = headerHeight + (nav?.offsetHeight ?? 0);
      const bottom = bar.offsetHeight;
      const key = [top, headerHeight, bottom, window.innerHeight, page.offsetHeight].join('/');
      if (key === dimensions) return;
      dimensions = key;
      page.style.setProperty('--header-height', headerHeight + 'px');
      page.style.setProperty('--anchor-offset', top + 'px');
      root.style.setProperty('--purchase-height', bottom + 'px');
      observer?.disconnect();
      // The section strip follows the inline actions in flow and only sticks after them.
      observer = new IntersectionObserver(([entry]) => {
        setFullyVisible(entry.isIntersecting && entry.intersectionRatio === 1);
      }, { threshold: 1, rootMargin: `-${headerHeight}px 0px -${bottom}px 0px` });
      observer.observe(cta);

      // Track all section starts above the header line, including instant jumps over whole sections.
      anchors?.disconnect();
      const passed = new Set<Element>();
      anchors = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) passed.add(entry.target);
          else passed.delete(entry.target);
        }
        const current = latestFirst.find(section => passed.has(section)) ?? sections[0];
        setSectionId(current?.id ?? '');
      }, { rootMargin: `${page.offsetHeight}px 0px ${top + 8 - window.innerHeight}px 0px` });
      sections.forEach(section => anchors.observe(section));
    }

    // The final reviews can be shorter than the viewport and never reach the header line.
    const end = page.querySelector('[data-page-end]');
    const endObserver = end && new IntersectionObserver(([entry]) => {
      setLastAnchor(entry.isIntersecting ? latestFirst[0]?.id ?? '' : '');
    });
    if (end) endObserver?.observe(end);
    const sizes = new ResizeObserver(measure);
    for (const element of [header, nav, bar, page]) if (element) sizes.observe(element, { box: 'border-box' });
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
      endObserver?.disconnect();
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
