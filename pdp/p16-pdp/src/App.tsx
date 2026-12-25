import { useCallback, useRef, useState } from 'react';
import ProductPage from './ProductPage';
import { useSetup, type PlanProps } from './purchase';

function PlanTwo(props: PlanProps) {
  const setup = useSetup();
  return <ProductPage {...props} plan="plan2" setup={setup} />;
}

const plans = ['plan1', 'plan2'] as const;
type Plan = (typeof plans)[number];

export default function App() {
  const [plan, setPlan] = useState<Plan>(() =>
    new URLSearchParams(location.search).get('plan') === '1' ? 'plan1' : 'plan2'
  );
  // Keep Plan 1's order across switches without mounting a second set of anchors and radios.
  const planOne = useSetup();
  const subtotal = useRef<HTMLDivElement>(null);
  const announceSubtotal = useCallback((text: string) => {
    if (subtotal.current && subtotal.current.textContent !== text) subtotal.current.textContent = text;
  }, []);
  const restoreFocus = useRef(false);
  const onReady = useCallback((page: HTMLElement) => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    const current = page.querySelector<HTMLElement>('[data-plan-switch] [aria-pressed=true]');
    const target = current?.offsetWidth ? current : page.querySelector<HTMLElement>('.p1-menu');
    target?.focus({ preventScroll: true });
  }, []);
  const planSwitcher = (
    <div data-plan-switch role="group" aria-label="Design plan switcher"
      className="inline-flex items-center rounded-[4px] border border-[#D9D9D6] bg-[#F6F6F6] p-0.5 text-xs font-medium">
      {plans.map((id, index) => (
        <button key={id} type="button" aria-pressed={plan === id}
          className={`cursor-pointer rounded-[4px] px-3 py-2 transition-colors ${
            plan === id ? 'bg-[#0077A8] font-semibold text-white' : 'text-[#5F646A] hover:text-black'
          }`}
          onClick={() => {
            restoreFocus.current = id !== plan;
            const url = new URL(location.href);
            if (id === 'plan1') url.searchParams.set('plan', '1');
            else url.searchParams.delete('plan');
            url.hash = '';
            history.replaceState(history.state, '', url);
            setPlan(id);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}>
          Plan {index + 1}
        </button>
      ))}
    </div>
  );

  const props = { planSwitcher, onSubtotal: announceSubtotal, onReady };
  return (
    <>
      <div className="sr-only tabular-nums" aria-live="polite" aria-atomic="true" data-subtotal ref={subtotal} />
      {plan === 'plan1'
        ? <ProductPage {...props} plan="plan1" setup={planOne} />
        : <PlanTwo {...props} />}
    </>
  );
}
