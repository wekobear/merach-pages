import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface BrandSwatch {
  cnName: string;
  enName: string;
  hex: string;
  rgb: string;
  cmyk?: string;
  pms?: string;
  ral?: string;
  ncs?: string;
  ratio?: string;
  lightText?: boolean;
}

const BRAND_NEUTRALS_AND_PRIMARY: BrandSwatch[] = [
  {
    cnName: '月牙白',
    enName: 'CRESCENT WHITE',
    hex: '#FFFFFF',
    rgb: '255, 255, 255',
    cmyk: '0, 0, 0, 0',
    pms: 'White',
  },
  {
    cnName: '底色灰',
    enName: 'PMS 9345 C',
    hex: '#ECECE7',
    rgb: '241, 239, 235',
    cmyk: '0, 0, 0, 7',
    ral: 'RAL 9003 Signal white',
    ncs: 'NCS S 0500-N',
  },
  {
    cnName: '一号灰',
    enName: 'PMS Cool Grey 1 C',
    hex: '#D9D9D6',
    rgb: '217, 217, 214',
    cmyk: '4, 2, 4, 8',
    ral: 'RAL 9002 Grey White',
    ncs: 'NCS S 1500-N',
  },
  {
    cnName: '三号灰',
    enName: 'PMS Cool Grey 3 C',
    hex: '#C8C9C7',
    rgb: '200, 201, 199',
    cmyk: '8, 5, 7, 16',
    ral: 'RAL 7047 Tele Grey #4',
    ncs: 'NCS S 2000-N',
  },
  {
    cnName: '五号灰',
    enName: 'PMS Cool Grey 5 C',
    hex: '#B1B3B3',
    rgb: '177, 179, 179',
    cmyk: '13, 9, 10, 27',
    ral: 'RAL 7038 Agate Grey',
    ncs: 'NCS S 3000-N',
  },
  {
    cnName: '七号灰',
    enName: 'PMS Cool Grey 7 C',
    hex: '#97999B',
    rgb: '151, 153, 155',
    cmyk: '20, 14, 12, 40',
    ral: 'RAL 7045 Tele Grey #1',
    ncs: 'NCS S 4000-N',
    lightText: true,
  },
  {
    cnName: '九号灰',
    enName: 'PMS Cool Grey 9 C',
    hex: '#75787B',
    rgb: '117, 120, 123',
    cmyk: '30, 22, 17, 57',
    ral: 'RAL 7046 Tele Grey #2',
    ncs: 'NCS S 5500-N',
    lightText: true,
  },
  {
    cnName: '十一号灰',
    enName: 'PMS Cool Grey 11 C',
    hex: '#53565A',
    rgb: '83, 86, 90',
    cmyk: '44, 34, 22, 77',
    ral: 'RAL 7011 Iron Grey',
    ncs: 'NCS S 7500-N',
    lightText: true,
  },
  {
    cnName: '暗夜黑',
    enName: 'PMS Black 6 C',
    hex: '#101820',
    rgb: '16, 24, 32',
    cmyk: '100, 79, 44, 93',
    ral: 'RAL 9011 Graphite Black',
    ncs: 'NCS S 9000-N',
    lightText: true,
  },
  {
    cnName: '星河蓝',
    enName: 'PMS 2995 C · 主品牌色',
    hex: '#14C3FF',
    rgb: '20, 195, 255',
    cmyk: '67, 4, 0, 0',
    ratio: '≤ 6%',
    lightText: true,
  },
  {
    cnName: '科技光',
    enName: 'PMS 291 C · 科技光感',
    hex: '#B4DEFF',
    rgb: '180, 222, 255',
    cmyk: '10, 0, 0, 25',
    ratio: '≤ 30%',
  },
];

const FUNCTIONAL_PERF_COLORS = [
  { cn: '冷却性能', en: 'Advanced Cooling', hex: '#14C3FF', rgb: '20, 195, 255', score: 79 },
  { cn: '燃脂性能', en: 'Fat-Burning Efficiency', hex: '#FF7049', rgb: '255, 112, 73', score: 88 },
  { cn: '功率性能', en: 'Power Effect', hex: '#08D994', rgb: '8, 217, 148', score: 84 },
  { cn: '速度性能', en: 'Speed', hex: '#179DFC', rgb: '23, 157, 252', score: 95 },
  { cn: '降噪性能', en: 'Noise Reduction', hex: '#A7C7FF', rgb: '167, 199, 255', score: 74 },
];

export const MerachColorsView: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [selectedSwatch, setSelectedSwatch] = useState<BrandSwatch>(
    BRAND_NEUTRALS_AND_PRIMARY[9] // 默认高亮星河蓝
  );

  const copyColor = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1400);
  };

  return (
    <div className="space-y-11">
      {/* 1. 品牌基础色阶 11 色 (From 品牌色 VI 规范 26:609) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            1. 品牌标准色谱（无彩色阶 + 星河蓝 + 科技光）
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--muted)]">
            Merach 主色调由月牙白至暗夜黑的多层次中性灰阶构成，以「星河蓝 #14C3FF」作为灵魂亮点，以「科技光 #B4DEFF」刻画影调质感。点击任意色条查看完整 Pantone / RAL / NCS / CMYK 色值并复制 HEX。
          </p>
        </div>

        {/* Interactive 11-column Palette Strip */}
        <div className="hero-surface overflow-hidden rounded-[16px]">
          <div className="grid grid-cols-11 h-[156px]">
            {BRAND_NEUTRALS_AND_PRIMARY.map((swatch) => {
              const active = selectedSwatch.hex === swatch.hex && selectedSwatch.cnName === swatch.cnName;
              return (
                <button
                  key={swatch.cnName}
                  type="button"
                  onClick={() => {
                    setSelectedSwatch(swatch);
                    copyColor(swatch.hex);
                  }}
                  title={`${swatch.cnName} ${swatch.hex}（点击复制）`}
                  className={`group relative flex cursor-pointer flex-col justify-between p-2 text-left transition-transform duration-150 focus:outline-none ${
                    active ? 'z-10 ring-2 ring-inset ring-[var(--foreground)]' : ''
                  }`}
                  style={{
                    backgroundColor: swatch.hex,
                    color: swatch.lightText ? '#ffffff' : '#18181b',
                  }}
                >
                  <span className="text-[10.5px] font-medium leading-tight opacity-90">
                    {swatch.cnName}
                  </span>
                  <div className="space-y-0.5">
                    {swatch.ratio && (
                      <div className="font-mono text-[10px] font-semibold opacity-90">
                        {swatch.ratio}
                      </div>
                    )}
                    <div className="hidden font-mono text-[9.5px] opacity-75 sm:block">
                      {swatch.hex.replace('#', '')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Swatch Full Specs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--separator)] p-4 sm:px-5">
            <div className="flex items-center gap-3.5">
              <div
                className="h-12 w-12 shrink-0 rounded-[12px] border border-black/10 shadow-xs dark:border-white/15"
                style={{ backgroundColor: selectedSwatch.hex }}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold text-[var(--foreground)]">
                    {selectedSwatch.cnName}
                  </span>
                  <span className="text-[12.5px] text-[var(--muted)]">{selectedSwatch.enName}</span>
                  {selectedSwatch.ratio && (
                    <span className="rounded-full bg-[#14C3FF]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0284C7] dark:text-[#14C3FF]">
                      占比 {selectedSwatch.ratio}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11.5px] text-[var(--muted)]">
                  <span>HEX {selectedSwatch.hex}</span>
                  <span>RGB ({selectedSwatch.rgb})</span>
                  {selectedSwatch.cmyk && <span>CMYK ({selectedSwatch.cmyk})</span>}
                  {selectedSwatch.ral && <span>{selectedSwatch.ral}</span>}
                  {selectedSwatch.ncs && <span>{selectedSwatch.ncs}</span>}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => copyColor(selectedSwatch.hex)}
              className="hero-pill inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium"
            >
              {copiedHex === selectedSwatch.hex ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>已复制 {selectedSwatch.hex}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>复制 HEX</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 2. 色彩比例规范 Color Ratio (From 26:608 & 26:609) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            2. 色彩比例规范（Color Ratio）
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            以黑灰白多层次色阶作为画面主基底，严格控制高饱和品牌色、渐变光感与多维点缀色的面积占比。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              title: '星河蓝 · 品牌核心色',
              ratio: '≤ 6%',
              color: '#14C3FF',
              pct: 6,
              desc: '演绎 MERACH 的灵魂与智慧，以点缀性运用成为画面亮色与主角；须克制使用，不可大面积着色。',
            },
            {
              title: '科技光感 · 渐变影调',
              ratio: '≤ 30%',
              color: '#B4DEFF',
              pct: 30,
              desc: '彰显 MERACH 的气质与格调，仅限用于画面影调与辅助图形应用，其他场景不建议大面积使用渐变。',
            },
            {
              title: '点缀色 · Accent Color',
              ratio: '≤ 3%',
              color: '#FF7049',
              pct: 3,
              desc: '用于丰富画面与区分市场或人群特征，可灵活选用多维色彩，但在整体产品/页面色彩占比中须 ≤ 3%。',
            },
          ].map((rule) => {
            const radius = 34;
            const circumference = 2 * Math.PI * radius;
            const dash = (rule.pct / 100) * circumference;
            return (
              <div key={rule.title} className="hero-surface flex flex-col justify-between rounded-[16px] p-5">
                <div className="flex items-center gap-4">
                  <div className="relative h-[82px] w-[82px] shrink-0">
                    <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
                      <circle
                        cx="42"
                        cy="42"
                        r={radius}
                        fill="none"
                        stroke="var(--default)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="42"
                        cy="42"
                        r={radius}
                        fill="none"
                        stroke={rule.color}
                        strokeWidth="8"
                        strokeDasharray={`${dash} ${circumference}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[13px] font-bold text-[var(--foreground)]">
                      {rule.ratio}
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-[var(--foreground)]">
                      {rule.title}
                    </div>
                    <div className="mt-0.5 font-mono text-[11.5px] text-[var(--muted)]">
                      {rule.color}
                    </div>
                  </div>
                </div>
                <p className="mt-3.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  {rule.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 海外线上视觉品牌色规范应用 (From Frame 1 10:3) */}
      <section className="space-y-5">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            3. 线上视觉品牌色与科技光应用规范
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            同步自 Figma「海外线上视觉品牌色规范应用」画布，规范主品牌色、科技光渐变、5 大性能数据辅助色与深色辅助色。
          </p>
        </div>

        {/* 主品牌色 + 科技光色 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* 主品牌色 #14C3FF */}
          <div className="hero-surface overflow-hidden rounded-[16px]">
            <button
              type="button"
              onClick={() => copyColor('#14C3FF')}
              className="flex h-[132px] w-full cursor-pointer flex-col justify-between bg-[#14C3FF] p-5 text-left text-white transition-opacity hover:opacity-95"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium">
                  主品牌色 · Primary
                </span>
                <span className="font-mono text-[11px] opacity-85">
                  {copiedHex === '#14C3FF' ? '已复制 ✓' : '点击复制'}
                </span>
              </div>
              <div>
                <div className="text-[18px] font-bold tracking-tight">星河蓝 #14C3FF</div>
                <div className="font-mono text-[12px] opacity-90">RGB 20, 195, 255</div>
              </div>
            </button>
            <div className="flex items-center justify-between p-4">
              <div className="text-[12.5px] text-[var(--muted)]">
                用于关键数据强调（如 4X 性能倍数）、核心 CTA 与图形标点缀
              </div>
              <span
                className="ml-3 shrink-0 text-[28px] font-extrabold tracking-tight"
                style={{
                  background: 'linear-gradient(180deg, #14C3FF 0%, #B4DEFF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                4X
              </span>
            </div>
          </div>

          {/* 科技光色渐变 */}
          <div className="hero-surface overflow-hidden rounded-[16px]">
            <div
              className="flex h-[132px] w-full flex-col justify-between p-5 text-white"
              style={{
                background: 'linear-gradient(90deg, #43EBF8 0%, #179DFC 100%)',
              }}
            >
              <span className="w-fit rounded-full bg-black/15 px-2.5 py-0.5 text-[11px] font-medium">
                科技光色 · Tech Glow Gradient
              </span>
              <div className="flex items-end justify-between font-mono text-[11.5px]">
                <button
                  type="button"
                  onClick={() => copyColor('#43EBF8')}
                  className="cursor-pointer rounded bg-black/15 px-2 py-1 hover:bg-black/25"
                >
                  #43EBF8 · RGB 67,235,248
                </button>
                <button
                  type="button"
                  onClick={() => copyColor('#179DFC')}
                  className="cursor-pointer rounded bg-black/15 px-2 py-1 hover:bg-black/25"
                >
                  #179DFC · RGB 23,157,252
                </button>
              </div>
            </div>
            <div className="p-4 text-[12.5px] text-[var(--muted)]">
              用于智能旋钮光环、速度仪表盘刻度弧光与科技动效高光过渡。
            </div>
          </div>
        </div>

        {/* 功能辅助色（5 大性能数据色 + 暗色指标卡示意） */}
        <div className="hero-surface rounded-[16px] p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              功能辅助色（运动性能数据可视化）
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              用于产品参数对比条、App 训练数据看板及详情页性能维度区分
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {FUNCTIONAL_PERF_COLORS.map((c) => (
              <button
                key={c.cn}
                type="button"
                onClick={() => copyColor(c.hex)}
                className="group cursor-pointer overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--background)] text-left transition-transform active:scale-[0.98]"
              >
                <div className="h-[58px] w-full" style={{ backgroundColor: c.hex }} />
                <div className="p-2.5">
                  <div className="text-[12.5px] font-semibold text-[var(--foreground)]">{c.cn}</div>
                  <div className="truncate text-[10.5px] text-[var(--muted)]">{c.en}</div>
                  <div className="mt-1 font-mono text-[10.5px] text-[var(--muted)]">
                    {copiedHex === c.hex ? '已复制 ✓' : c.hex}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Live Dark Performance Bar Reference Preview (matching Figma 17:359) */}
          <div className="rounded-[14px] bg-[#0b0d11] p-5 text-white">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-white/60">
                性能辅助色暗底数据条示意参考
              </span>
              <span className="font-mono text-[10.5px] text-white/40">Dark Metric Surface</span>
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              {FUNCTIONAL_PERF_COLORS.map((metric) => (
                <div key={metric.en} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="text-white/85">{metric.en}</span>
                    <span className="font-mono font-semibold" style={{ color: metric.hex }}>
                      {metric.score}
                    </span>
                  </div>
                  <div className="h-[6px] w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${metric.score}%`, backgroundColor: metric.hex }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 深色辅助色 (#00356D + #000000) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              name: '深海蓝 · 深色辅助色',
              hex: '#00356D',
              rgb: 'RGB 0, 53, 109',
              desc: '用于权威专家推荐模块、数据图表主色及高端科技氛围深蓝底色。',
            },
            {
              name: '纯黑色 · 深色基底',
              hex: '#000000',
              rgb: 'RGB 0, 0, 0',
              desc: '用于视频片尾定版、旗舰产品暗黑视觉专区及高对比度主标题。',
            },
          ].map((darkColor) => (
            <button
              key={darkColor.hex}
              type="button"
              onClick={() => copyColor(darkColor.hex)}
              className="hero-surface hero-pressable cursor-pointer overflow-hidden rounded-[16px] text-left"
            >
              <div
                className="flex h-[108px] flex-col justify-between p-5 text-white"
                style={{ backgroundColor: darkColor.hex }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold">{darkColor.name}</span>
                  <span className="font-mono text-[11px] opacity-75">
                    {copiedHex === darkColor.hex ? '已复制 ✓' : '点击复制'}
                  </span>
                </div>
                <div className="font-mono text-[12px] opacity-85">
                  {darkColor.rgb} · HEX {darkColor.hex}
                </div>
              </div>
              <div className="p-4 text-[12.5px] leading-relaxed text-[var(--muted)]">
                {darkColor.desc}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
