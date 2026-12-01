import React, { useState } from 'react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { HeroWordmark } from './HeroLogo';

interface HeroShowcaseCardProps {
  onOpenComponents: () => void;
  onOpenFoundations: () => void;
  platform: 'web' | 'native';
  lang?: 'CN' | 'EN';
}

export const HeroShowcaseCard: React.FC<HeroShowcaseCardProps> = ({
  onOpenComponents,
  onOpenFoundations,
  platform,
  lang = 'CN',
}) => {
  const [phoneDark, setPhoneDark] = useState(false);

  return (
    <div
      className="relative w-full overflow-hidden rounded-[18px] border transition-colors"
      style={{
        backgroundColor: 'var(--hero-card-bg)',
        borderColor: 'var(--hero-card-border)',
        minHeight: '356px',
      }}
    >
      {/* Subtle top-left isometric dashed wireframe background */}
      <svg
        className="pointer-events-none absolute -top-2 -left-1 h-[240px] w-[260px] text-[var(--border)] opacity-75"
        viewBox="0 0 260 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M-6 26L86 -20V116L-6 162V26Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <path
          d="M86 58L182 10V170L86 218V58Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Subtle ambient glow behind phone */}
      <div
        className="pointer-events-none absolute right-6 top-6 h-64 w-64 rounded-full blur-3xl opacity-35 dark:opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(167,198,255,0.55) 0%, rgba(216,180,254,0.35) 55%, transparent 100%)',
        }}
      />

      <div className="relative z-10 flex h-full min-h-[356px] flex-col justify-between gap-8 px-8 pt-8 md:flex-row md:items-end md:px-10">
        {/* Bottom-left branding */}
        <div className="flex flex-col justify-end pb-9 pt-12 md:pt-0">
          <HeroWordmark size="lg" badge={platform === 'native' ? 'Native' : 'Web UI'} />
          <p className="mt-4 text-[19px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
            {lang === 'CN'
              ? '灵活 · 降噪 · 统一，让设计不再从零开始。'
              : 'Flexible. Minimal. Consistent.'}
          </p>
        </div>

        {/* Right iPhone Mockup Frame peeking cleanly from bottom */}
        <div className="mx-auto w-[248px] shrink-0 md:mx-0 md:mr-4">
          <div
            className={`relative rounded-t-[40px] border-[7px] border-b-0 border-[#1c1c1e] shadow-[0_18px_40px_rgba(0,0,0,0.14)] transition-colors duration-300 ${
              phoneDark
                ? 'phone-dark bg-[#0e0e11] text-white'
                : 'bg-[#f7f7f9] text-[#18181b]'
            }`}
            style={{
              height: '302px',
            }}
          >
            {/* Outer subtle metallic rim highlight */}
            <div className="pointer-events-none absolute -inset-[8px] rounded-t-[42px] border border-white/15" />

            {/* Status bar */}
            <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[10px] font-semibold">
              <span className="tracking-tight">9:41</span>
              {/* Dynamic Island */}
              <div className="h-[18px] w-[66px] rounded-full bg-[#09090b]" />
              {/* Signal / Wifi / Battery */}
              <div className="flex items-center gap-1">
                <div className="flex items-end gap-[1.5px]">
                  <span className="h-[4px] w-[2px] rounded-full bg-current" />
                  <span className="h-[6px] w-[2px] rounded-full bg-current" />
                  <span className="h-[8px] w-[2px] rounded-full bg-current" />
                  <span className="h-[9.5px] w-[2px] rounded-full bg-current opacity-35" />
                </div>
                <div className="ml-0.5 flex items-center">
                  <div className="h-[9px] w-[16px] rounded-[2.5px] border border-current/50 p-[1.5px]">
                    <div className="h-full w-full rounded-[1px] bg-current" />
                  </div>
                </div>
              </div>
            </div>

            {/* In-phone App Header */}
            <div className="relative flex items-center justify-center px-3.5 pt-1.5 pb-3">
              <div className="flex items-center">
                <img
                  src={`${import.meta.env.BASE_URL}${phoneDark ? 'assets/merach-wordmark-light.svg' : 'assets/merach-wordmark-dark.svg'}`}
                  alt="MERACH"
                  className="h-[11px] w-auto object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => setPhoneDark((d) => !d)}
                title="切换手机内暗色预览"
                className={`hero-pressable absolute right-3.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full shadow-sm transition-colors ${
                  phoneDark
                    ? 'bg-[#222229] text-amber-300 hover:bg-[#2c2c35]'
                    : 'bg-white text-[#18181b] hover:bg-neutral-50'
                }`}
              >
                {phoneDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5 fill-current" />}
              </button>
            </div>

            {/* In-phone Preview Cards */}
            <div className="flex flex-col gap-2.5 px-3">
              {/* Components Card */}
              <button
                type="button"
                onClick={onOpenComponents}
                className="phone-card-components hero-pressable group relative flex h-[104px] w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[16px] border border-black/[0.04] p-3.5 text-left shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-white/[0.07]"
              >
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[14px] font-semibold tracking-[-0.02em] leading-tight">
                      Components
                    </div>
                    <div className="mt-0.5 text-[10px] opacity-60">
                      {lang === 'CN' ? '探索 78 项原子化组件' : 'Explore 78 Merach components'}
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </button>

              {/* Foundations / Tokens Card */}
              <button
                type="button"
                onClick={onOpenFoundations}
                className="phone-card-themes hero-pressable group relative flex h-[104px] w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[16px] border border-black/[0.04] p-3.5 text-left shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-white/[0.07]"
              >
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[14px] font-semibold tracking-[-0.02em] leading-tight">
                      Foundations
                    </div>
                    <div className="mt-0.5 text-[10px] opacity-60">
                      {lang === 'CN' ? '色彩、圆角与表面阴影规范' : 'Colors, radius & shadows'}
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
