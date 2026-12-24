import { Activity, lazy, Suspense, useCallback, useRef, useState } from 'react';
import PlanTwo from './PlanTwoMammotion';

const PlanOne = lazy(() => import('./PlanOne'));
const plans = ['plan1', 'plan2'] as const;
type Plan = (typeof plans)[number];

export default function App() {
  const [plan, setPlan] = useState<Plan>(() =>
    new URLSearchParams(location.search).get('plan') === '1' ? 'plan1' : 'plan2'
  );
  const [visitedOne, setVisitedOne] = useState(plan === 'plan1');
  const subtotal = useRef<HTMLDivElement>(null);
  // Updating this dedicated live region must not rerender both plans or announce a duplicate total.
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
            if (id === 'plan1') setVisitedOne(true);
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

  return (
    <>
      <div className="sr-only tabular-nums" aria-live="polite" aria-atomic="true" data-subtotal ref={subtotal} />
      {visitedOne && (
        <Activity mode={plan === 'plan1' ? 'visible' : 'hidden'}>
          <Suspense fallback={<div className="flex justify-end p-4">{planSwitcher}<span role="status" className="sr-only">Loading plan</span></div>}>
            <PlanOne planSwitcher={planSwitcher} onSubtotal={announceSubtotal} onReady={onReady} />
          </Suspense>
        </Activity>
      )}
      {plan === 'plan2' && <PlanTwo planSwitcher={planSwitcher} onSubtotal={announceSubtotal} onReady={onReady} />}
    </>
  );
}
