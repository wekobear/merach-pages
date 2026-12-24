import { useState, type ReactNode } from 'react';
import { Box, Check, Layers, SlidersHorizontal } from 'lucide-react';
import { GALLERY, VARIANTS } from './data';
import { formatMoney } from './pricing';

const views = [
  { key: 'cards', label: 'Models' }, { key: 'load', label: 'Resistance' },
  { key: 'guide', label: 'Fit guide' }, { key: 'table', label: 'Table' },
] as const;
const models = ['pro', 'elite'] as const;
const facts = {
  pro: { type: 'Plate-loaded', image: GALLERY[0].src, plate: 220, stack: 0, boxes: 7 },
  elite: { type: 'Weight stacks + plates', image: GALLERY[1].src, plate: 220, stack: 145, boxes: 11 },
};
const maximumLoad = facts.elite.plate + facts.elite.stack;

function ModelCards() {
  return <div className="grid gap-4 sm:grid-cols-2">
    {models.map(model => {
      const item = facts[model];
      return <article key={model} className="overflow-hidden rounded-[6px] border border-[#D9D9D6] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E5EA] px-4 py-3 sm:px-6">
          <h3 className="text-xl font-semibold tracking-tight text-black">{VARIANTS[model].name}</h3>
          <span className="text-right text-xs font-medium text-[#5F646A]">{item.type}</span>
        </div>
        <img src={item.image} loading="lazy" decoding="async" alt={VARIANTS[model].name} className="mx-auto h-44 w-full object-contain p-2 sm:h-52 lg:h-60"/>
        <div className="grid grid-cols-2 gap-4 border-y border-[#E5E5EA] px-4 py-4 sm:px-6">
          <div><p className="text-xs text-[#5F646A]">Resistance per side</p>
            <p className="mt-1 text-xl font-semibold text-black">{item.plate + item.stack} lb</p></div>
          <div><p className="text-xs text-[#5F646A]">Machine only</p>
            <p className="mt-1 text-xl font-semibold text-black">{formatMoney(VARIANTS[model].price)}</p></div>
        </div>
        <p className="px-4 py-4 text-sm leading-relaxed text-[#42464A] sm:px-6">{VARIANTS[model].subSpec} · {item.boxes} shipping boxes</p>
      </article>;
    })}
  </div>;
}

function LoadComparison() {
  return <div className="grid overflow-hidden rounded-[6px] border border-[#D9D9D6] bg-white md:grid-cols-[1.2fr_.8fr]">
    <div className="px-5 py-6 sm:p-8">
      <h3 className="text-xl font-semibold tracking-tight text-black">Resistance per side</h3>
      <div className="mb-7 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#42464A]">
        <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px] bg-[#0077A8]"/>Plate load</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px] bg-[#18181B]"/>Built-in stack</span>
      </div>
      {models.map(model => {
        const item = facts[model];
        return <div key={model} className="mt-6">
          <div className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold">{VARIANTS[model].name}</span>
            <span className="text-2xl font-semibold tracking-tight">{item.stack + item.plate} lb</span></div>
          <div aria-hidden="true" className="mt-2 flex h-5 overflow-hidden rounded-[4px] bg-[#F0F1F2]">
            <span className="bg-[#0077A8]" style={{ width: `${item.plate / maximumLoad * 100}%` }}/>
            <span className="bg-[#18181B]" style={{ width: `${item.stack / maximumLoad * 100}%` }}/>
          </div>
          <p className="mt-1.5 text-xs text-[#5F646A]">{item.plate} lb in plates{item.stack ? ` + ${item.stack} lb built-in stack` : ' · no built-in stack'}</p>
        </div>;
      })}
    </div>
    <div className="flex flex-col justify-center bg-[#18181B] p-6 text-white sm:p-8">
      <h3 className="text-xl font-semibold tracking-tight">Shared hardware</h3>
      <ul className="mt-5 space-y-4 text-sm">
        {['3 × 3 in steel uprights', 'Vertical and 7° Smith bar paths', '2:1 independent cable system'].map(line =>
          <li key={line} className="flex items-center gap-2.5"><Check size={16} aria-hidden className="text-[#14C3FF]"/>{line}</li>)}
      </ul>
    </div>
  </div>;
}

const choices = [
  { key: 'plates', title: 'I already own plates', result: 'pro', reason: 'Load your existing Olympic plates onto the PRO. Its frame and cable system match the ELITE, and it ships in seven boxes.', icon: Layers },
  { key: 'pins', title: 'I want quick weight changes', result: 'elite', reason: 'Two built-in 145 lb stacks let you change resistance with a selector pin. Add Olympic plates when you want more than the stack alone.', icon: SlidersHorizontal },
  { key: 'unbox', title: 'I want built-in resistance', result: 'elite', reason: 'The ELITE includes a 145 lb weight stack on each side. Add plates for up to 365 lb per side. This model ships in eleven boxes.', icon: Box },
] as const;

function FitGuide() {
  const [choice, setChoice] = useState<(typeof choices)[number]>(choices[0]);
  const model = choice.result;
  return <div className="grid gap-4 md:grid-cols-[.9fr_1.1fr]">
    <div className="rounded-[6px] border border-[#D9D9D6] bg-white p-5 sm:p-6">
      <h3 className="text-xl font-semibold tracking-tight">What matters to you?</h3>
      <div className="mt-4 space-y-2">
        {choices.map(item => <button key={item.key} type="button" aria-pressed={choice.key === item.key} onClick={() => setChoice(item)}
          className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[4px] border px-3 text-left text-sm font-medium ${choice.key === item.key ? 'border-[#0077A8] bg-[#EDF7FA] text-[#00638C]' : 'border-[#D9D9D6] text-black hover:border-[#0077A8]'}`}>
          <item.icon size={17} aria-hidden/>{item.title}
        </button>)}
      </div>
    </div>
    <article aria-live="polite" className="flex min-w-0 items-center gap-3 rounded-[6px] border border-[#D9D9D6] bg-white p-4 sm:p-6">
      <img src={facts[model].image} loading="lazy" alt="" className="w-1/3 shrink-0 object-contain"/>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#0077A8]">Your match</p>
        <h3 className="mt-1 text-2xl font-semibold tracking-tight">{VARIANTS[model].name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#42464A]">{choice.reason}</p>
        <p className="mt-3 text-sm font-semibold">{formatMoney(VARIANTS[model].price)} · machine only</p>
      </div>
    </article>
  </div>;
}

export default function ComparisonExplorer({ children }: { children: ReactNode }) {
  const [view, setView] = useState<(typeof views)[number]['key']>('cards');
  return <>
    <div role="group" aria-label="Model comparison views" className="mx-auto mb-5 grid w-fit max-w-full grid-cols-2 gap-1 sm:grid-cols-4 rounded-[4px] border border-[#D9D9D6] bg-white p-1">
      {views.map(item => <button key={item.key} type="button" aria-pressed={view === item.key}
        onClick={() => setView(item.key)} className={`min-h-11 cursor-pointer rounded-[4px] px-2 text-xs font-semibold sm:px-5 ${view === item.key ? 'bg-[#0077A8] text-white' : 'text-[#5F646A] hover:text-black'}`}>
        {item.label}
      </button>)}
    </div>
    {view === 'cards' && <ModelCards/>}
    {view === 'load' && <LoadComparison/>}
    {view === 'guide' && <FitGuide/>}
    {view === 'table' && children}
  </>;
}
