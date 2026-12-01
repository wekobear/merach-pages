import React, { useState } from 'react';
import { Check, Copy, SlidersHorizontal } from 'lucide-react';

interface TypeScaleItem {
  token: string;
  role: string;
  size: string;
  lineHeight: string;
  tracking: string;
  weight: number;
  weightLabel: string;
  sample: string;
  usage: string;
  tailwind: string;
}

const TYPE_SCALE: TypeScaleItem[] = [
  {
    token: '--text-display',
    role: 'Display · 首屏大标',
    size: '48px',
    lineHeight: '1.1',
    tracking: '-0.03em',
    weight: 700,
    weightLabel: 'Bold 700',
    sample: '4X Fat-Burning Efficiency',
    usage: '官网 Hero 主标、核心性能倍数与活动大字展示',
    tailwind: 'text-[48px] font-bold leading-[1.1] tracking-[-0.03em]',
  },
  {
    token: '--text-h1',
    role: 'H1 · 页面主标题',
    size: '30px',
    lineHeight: '1.25',
    tracking: '-0.022em',
    weight: 600,
    weightLabel: 'SemiBold 600',
    sample: 'Merach Design System 视觉规范',
    usage: '文档页面顶部标题、模块首页一级标题',
    tailwind: 'text-[30px] font-semibold leading-[1.25] tracking-[-0.022em]',
  },
  {
    token: '--text-h2',
    role: 'H2 · 章节标题',
    size: '20px',
    lineHeight: '1.35',
    tracking: '-0.018em',
    weight: 600,
    weightLabel: 'SemiBold 600',
    sample: '原子设计五层体系与交互规范',
    usage: '正文二级章节、页面功能区块标题',
    tailwind: 'text-[20px] font-semibold leading-[1.35] tracking-[-0.018em]',
  },
  {
    token: '--text-h3',
    role: 'H3 · 卡片 / 弹窗标题',
    size: '16px',
    lineHeight: '1.4',
    tracking: '-0.012em',
    weight: 600,
    weightLabel: 'SemiBold 600',
    sample: 'Product 产品卡片 · 多端适配规范',
    usage: '卡片标题、Dialog 弹窗标题、子分组标题',
    tailwind: 'text-[16px] font-semibold leading-[1.4] tracking-[-0.012em]',
  },
  {
    token: '--text-lead',
    role: 'Lead · 引导摘要',
    size: '16px',
    lineHeight: '1.6',
    tracking: '-0.006em',
    weight: 400,
    weightLabel: 'Regular 400',
    sample: '灵活 · 降噪 · 统一，构建克制且一致的品牌体验。',
    usage: '页面主标题下方副标题导语',
    tailwind: 'text-[16px] font-normal leading-[1.6] tracking-[-0.006em]',
  },
  {
    token: '--text-body',
    role: 'Body · 标准正文',
    size: '15px',
    lineHeight: '1.7',
    tracking: '0',
    weight: 400,
    weightLabel: 'Regular 400',
    sample: 'Inter 具备高 x-height 与清晰的字怀结构，在中英文混排及小字号屏幕上依然保持极佳可读性。',
    usage: '文档正文、产品详情说明、长段落描述',
    tailwind: 'text-[15px] font-normal leading-[1.7]',
  },
  {
    token: '--text-control',
    role: 'Control · 交互控件',
    size: '13.5px',
    lineHeight: '1.4',
    tracking: '0',
    weight: 500,
    weightLabel: 'Medium 500',
    sample: 'Button 按钮 · Switch 开关 · Tabs 选项卡',
    usage: '按钮文字、左侧导航项、输入框内容与选项卡标签',
    tailwind: 'text-[13.5px] font-medium leading-[1.4]',
  },
  {
    token: '--text-caption',
    role: 'Caption · 辅助说明',
    size: '12px',
    lineHeight: '1.45',
    tracking: '0',
    weight: 400,
    weightLabel: 'Regular 400',
    sample: 'RGB (20, 195, 255) · HEX #14C3FF · 占比 ≤ 6%',
    usage: '次要说明、参数标注、表格副标题与时间戳',
    tailwind: 'text-[12px] font-normal leading-[1.45]',
  },
  {
    token: '--text-micro',
    role: 'Micro · 徽标与角标',
    size: '11px',
    lineHeight: '1.3',
    tracking: '0.01em',
    weight: 500,
    weightLabel: 'Medium 500',
    sample: 'NEW · 已完成 · 1920 × 1080',
    usage: '状态徽标、气泡角标、画布尺寸标签',
    tailwind: 'text-[11px] font-medium leading-[1.3] tracking-[0.01em]',
  },
];

const WEIGHTS = [
  { weight: 400, name: 'Regular', cn: '常规体', usage: '正文段落、长文本说明、输入内容' },
  { weight: 500, name: 'Medium', cn: '中等体', usage: '按钮、导航菜单、标签、选项卡、辅助强调' },
  { weight: 600, name: 'SemiBold', cn: '半粗体', usage: 'H1 / H2 / H3 标题、卡片标题、关键数据' },
  { weight: 700, name: 'Bold', cn: '粗体', usage: '首屏 Display 大标题、价格主数字' },
  { weight: 800, name: 'ExtraBold', cn: '特粗体', usage: '营销 KV 倍数指标（如 4X、150%）' },
];

export const TypographySpecView: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sampleText, setSampleText] = useState('MERACH 麦瑞克 · 4X Power Effect · 00:48:26');
  const [previewSize, setPreviewSize] = useState(28);
  const [previewWeight, setPreviewWeight] = useState(600);
  const [previewTracking, setPreviewTracking] = useState<'-0.025em' | '0' | '0.02em'>('-0.025em');
  const [tabularNums, setTabularNums] = useState(true);

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const cssSnippet = `:root {
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}

html {
  font-family: var(--font-sans);
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  -webkit-font-smoothing: antialiased;
}`;

  return (
    <div className="space-y-11">
      {/* 1. 字体家族与全局规范 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            1. 品牌主字体：Inter
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--muted)]">
            Merach Design System 全站及跨端数字产品统一采用开源无衬线字体 <strong className="font-semibold text-[var(--foreground)]">Inter</strong>（SIL Open Font License 1.1，可免费商用）。Inter 专为高分辨率屏幕打造，拥有宽松的 x-height、高辨识度数字与完善的 OpenType 特性；中文环境平滑回退至系统苹方（PingFang SC）/ 微软雅黑。
          </p>
        </div>

        {/* Hero Font Specimen Card */}
        <div className="hero-surface overflow-hidden rounded-[16px]">
          <div className="border-b border-[var(--separator)] p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div className="text-[52px] font-semibold leading-none tracking-[-0.035em] text-[var(--foreground)] sm:text-[64px]">
                Aa Inter
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
                  OFL 1.1 免费商用
                </span>
                <span className="rounded-full bg-[var(--default)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--foreground)]">
                  Variable 300–800
                </span>
                <span className="rounded-full bg-[#14C3FF]/15 px-2.5 py-1 text-[11.5px] font-medium text-[#0284C7] dark:text-[#14C3FF]">
                  已全局生效
                </span>
              </div>
            </div>
            <p className="mt-5 text-[18px] leading-relaxed tracking-[-0.015em] text-[var(--foreground)]/85">
              ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz
              <br />
              <span className="tabular-nums">0123456789 · ¥2,999.00 · 4X · 95% · 00:45:18</span>
            </p>
          </div>

          <div className="bg-[var(--background)]/70 p-4 sm:px-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-medium text-[var(--muted)]">
                CSS 全局字体栈与 OpenType 特性配置
              </span>
              <button
                type="button"
                onClick={() => copyText('css-font', cssSnippet)}
                className="hero-pill inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium"
              >
                {copiedId === 'css-font' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-[var(--muted)]" />
                    <span>复制 CSS</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3.5 text-[12px] leading-relaxed text-[var(--foreground)]">
              <code>{cssSnippet}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 2. 字重体系 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            2. 标准字重层级（Weights）
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            以 400 / 500 / 600 三档作为日常界面主力字重，700 与 800 仅用于首屏主视觉与核心性能数据强调。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          {WEIGHTS.map((w) => (
            <div key={w.weight} className="hero-surface flex flex-col justify-between rounded-[14px] p-4">
              <div>
                <div
                  className="text-[32px] leading-none tracking-[-0.03em] text-[var(--foreground)]"
                  style={{ fontWeight: w.weight }}
                >
                  Ag
                </div>
                <div className="mt-3 text-[13px] font-semibold text-[var(--foreground)]">
                  {w.name}
                </div>
                <div className="text-[11.5px] text-[var(--muted)] tabular-nums">
                  {w.cn} · {w.weight}
                </div>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--muted)]">{w.usage}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 字号阶梯与排版规范表 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            3. 字号阶梯与排版标尺（Type Scale）
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            大标题采用负字距（-0.02em ~ -0.03em）增强现代紧凑感，正文维持舒适行高（1.6 ~ 1.7）。点击任意行一键复制 Tailwind 类名。
          </p>
        </div>

        <div className="hero-surface divide-y divide-[var(--separator)] overflow-hidden rounded-[16px]">
          {TYPE_SCALE.map((row) => (
            <button
              key={row.token}
              type="button"
              onClick={() => copyText(row.token, row.tailwind)}
              className="group flex w-full cursor-pointer flex-col gap-2 p-5 text-left transition-colors hover:bg-[var(--background)]/70"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12.5px] font-semibold text-[var(--foreground)]">
                    {row.role}
                  </span>
                  <span className="rounded-md bg-[var(--default)] px-2 py-0.5 text-[11px] text-[var(--muted)] tabular-nums">
                    {row.size} / {row.lineHeight} · {row.weightLabel} · tracking {row.tracking}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11.5px] text-[var(--muted)] group-hover:text-[var(--foreground)]">
                  {copiedId === row.token ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">已复制类名</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>复制 Tailwind</span>
                    </>
                  )}
                </span>
              </div>

              <div
                className="truncate text-[var(--foreground)]"
                style={{
                  fontSize: row.size,
                  lineHeight: row.lineHeight,
                  letterSpacing: row.tracking,
                  fontWeight: row.weight,
                }}
              >
                {row.sample}
              </div>

              <div className="text-[12px] text-[var(--muted)]">{row.usage}</div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. 实时排版演练场 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            4. Inter 实时排版调试器
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            输入任意产品文案或运动指标，实时测试 Inter 字号、字重、字距与等宽数字（Tabular Numerals）表现。
          </p>
        </div>

        <div className="hero-surface rounded-[16px] p-5 sm:p-6 space-y-5">
          {/* Controls */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12px] text-[var(--muted)]">
                <span className="flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  字号大小
                </span>
                <span className="font-semibold text-[var(--foreground)] tabular-nums">
                  {previewSize}px
                </span>
              </div>
              <input
                type="range"
                min={12}
                max={54}
                value={previewSize}
                onChange={(e) => setPreviewSize(Number(e.target.value))}
                className="w-full accent-[#14C3FF] cursor-pointer"
              />
            </div>

            <div>
              <div className="mb-1.5 text-[12px] text-[var(--muted)]">字重 Weight</div>
              <div className="flex gap-1 rounded-full bg-[var(--default)] p-1">
                {[400, 500, 600, 700, 800].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setPreviewWeight(w)}
                    className={`flex-1 cursor-pointer rounded-full py-1 text-[11.5px] font-medium tabular-nums transition-all ${
                      previewWeight === w
                        ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                        : 'text-[var(--muted)]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] text-[var(--muted)]">字距 & 等宽数字</div>
              <div className="flex items-center gap-2">
                <div className="flex flex-1 rounded-full bg-[var(--default)] p-1">
                  {(
                    [
                      { v: '-0.025em', label: '紧凑' },
                      { v: '0', label: '标准' },
                      { v: '0.02em', label: '宽松' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.v}
                      type="button"
                      onClick={() => setPreviewTracking(t.v)}
                      className={`flex-1 cursor-pointer rounded-full py-1 text-[11px] font-medium transition-all ${
                        previewTracking === t.v
                          ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                          : 'text-[var(--muted)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setTabularNums((v) => !v)}
                  className={`cursor-pointer rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    tabularNums
                      ? 'bg-[#14C3FF]/18 text-[#0284C7] dark:text-[#14C3FF]'
                      : 'bg-[var(--default)] text-[var(--muted)]'
                  }`}
                >
                  等宽数字
                </button>
              </div>
            </div>
          </div>

          {/* Editable Preview Surface */}
          <input
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            aria-label="自定义预览文案"
            className="w-full rounded-[12px] border border-[var(--border)] bg-[var(--background)] px-4 py-5 text-[var(--foreground)] focus:border-[#14C3FF] focus:outline-none"
            style={{
              fontSize: `${previewSize}px`,
              fontWeight: previewWeight,
              letterSpacing: previewTracking,
              fontVariantNumeric: tabularNums ? 'tabular-nums' : 'normal',
            }}
          />

          {/* Merach Fitness Numeric Alignment Highlight */}
          <div className="grid grid-cols-3 gap-3 rounded-[12px] bg-[#0b0d11] p-4 text-white">
            {[
              { label: 'SPEED 速度', val: '12.8', unit: 'km/h', color: '#179DFC' },
              { label: 'CALORIES 燃脂', val: '486', unit: 'kcal', color: '#FF7049' },
              { label: 'DURATION 时长', val: '38:24', unit: 'min', color: '#14C3FF' },
            ].map((m) => (
              <div key={m.label}>
                <div className="text-[10.5px] font-medium tracking-[0.04em] text-white/55">
                  {m.label}
                </div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span
                    className="text-[26px] font-bold tracking-[-0.02em] tabular-nums"
                    style={{ color: m.color }}
                  >
                    {m.val}
                  </span>
                  <span className="text-[11px] text-white/50">{m.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
