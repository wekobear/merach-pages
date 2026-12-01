import React, { useState } from 'react';
import { Check, Copy, Layers, Maximize2, Monitor, Smartphone, Sparkles, Tablet } from 'lucide-react';
import { Button, Input, Tag } from '@/components/merach-ui';

/* ==========================================================================
 * Merach Homepage Foundation Specs (Aligned to DESIGN_SPEC_V1 & styles.css)
 * Exports: RadiusSpecView, LayoutSpecView, EffectsSpecView
 * ========================================================================== */

const CopyChip: React.FC<{ value: string; label?: string }> = ({ value, label }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      }}
      className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-[var(--default)] px-2 py-0.5 font-mono text-[11px] text-[var(--foreground)] transition-colors hover:bg-[var(--default-hover)]"
      title={`复制 ${value}`}
    >
      <span>{label ?? value}</span>
      {copied ? (
        <Check className="h-3 w-3 text-[#066A50] dark:text-[#08D994]" />
      ) : (
        <Copy className="h-3 w-3 text-[var(--muted)]" />
      )}
    </button>
  );
};

/* --------------------------------------------------------------------------
 * 1. Radius 圆角规范 (atom-radius)
 * -------------------------------------------------------------------------- */
const RADIUS_TIERS = [
  {
    token: '--merach-radius-btn',
    value: '4px',
    name: '微圆角 · 按钮与控件',
    usage: '主行动按钮（.btn-dark / .btn-white / .btn-outline-white）、表单输入框、数字步进器、商品角标、Tooltip 与内嵌小卡',
    frequency: '官网 CSS 高频标准（26 处）',
    previewClass: 'rounded-[4px]',
  },
  {
    token: '--merach-radius-card',
    value: '6px',
    name: '标准圆角 · 主展台与卡片',
    usage: '官网 3D 主展台容器（.system-variant-c）、Card 卡片、ProductCard 电商产品卡、Alert 提示框',
    frequency: '中大型容器标准',
    previewClass: 'rounded-[6px]',
  },
  {
    token: '--merach-radius-modal',
    value: '16px',
    name: '大圆角 · 强浮层弹窗',
    usage: 'Dialog 模态弹窗（.modal-card）、移动端底部抽屉顶部倒角（Drawer bottom）',
    frequency: '独立浮层专用',
    previewClass: 'rounded-[16px]',
  },
  {
    token: '--merach-radius-pill',
    value: '200px / 50%',
    name: '胶囊与正圆 · 搜索 / Toast / 微控件',
    usage: 'Search 弹窗输入框、Newsletter 邮件订阅栏、搜索推荐词标签、Toast 黑底通知条、圆形轮播箭头与徽标',
    frequency: '特定交互控件限定',
    previewClass: 'rounded-[200px]',
  },
] as const;

export const RadiusSpecView: React.FC = () => {
  const [activeTier, setActiveTier] = useState<number>(0);

  return (
    <div className="space-y-6">
      {/* Banner Summary */}
      <section className="hero-surface rounded-[6px] border border-[var(--merach-gray-3)]/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[640px]">
            <div className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#14C3FF]/12 px-2 py-0.5 text-[11.5px] font-medium text-[#0077A8] dark:text-[#14C3FF]">
              Merach 官网首页设计约束 · DESIGN_SPEC_V1
            </div>
            <h2 className="mt-2.5 text-[18px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              利落克制的工程美学：4px 按钮与 6px 卡片，而非全站大圆角胶囊
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">
              对照 Merach 官网首页（<code className="text-[12px]">index.html</code> / <code className="text-[12px]">styles.css</code>）实际视觉语言，
              全站按钮与基础控件采用硬朗利落的 <strong className="text-[var(--foreground)]">4px</strong> 圆角，展台与卡片采用{' '}
              <strong className="text-[var(--foreground)]">6px</strong>，仅在强浮层模态框使用 <strong className="text-[var(--foreground)]">16px</strong>，
              搜索/订阅输入框与 Toast 保留 <strong className="text-[var(--foreground)]">200px</strong> 胶囊形态以形成明确视觉层次。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <CopyChip value="4px" label="btn: 4px" />
            <CopyChip value="6px" label="card: 6px" />
            <CopyChip value="16px" label="modal: 16px" />
            <CopyChip value="200px" label="pill: 200px" />
          </div>
        </div>
      </section>

      {/* 4 Radius Tiers */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {RADIUS_TIERS.map((tier, idx) => {
          const selected = activeTier === idx;
          return (
            <button
              key={tier.token}
              type="button"
              onClick={() => setActiveTier(idx)}
              className={`hero-surface cursor-pointer rounded-[6px] border p-5 text-left transition-all ${
                selected
                  ? 'border-[#14C3FF] ring-2 ring-[#14C3FF]/20'
                  : 'border-[var(--merach-gray-3)]/70 hover:border-black/30 dark:hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-[var(--muted)]">{tier.frequency}</div>
                  <div className="mt-0.5 text-[15px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
                    {tier.name}
                  </div>
                </div>
                <span className="rounded-[4px] bg-black px-2 py-0.5 font-mono text-[12px] font-medium text-white tabular-nums dark:bg-white dark:text-black">
                  {tier.value}
                </span>
              </div>

              {/* Visual Corner Specimen */}
              <div className="mt-4 flex items-center gap-4 rounded-[6px] bg-[var(--background)] p-4">
                <div
                  className={`flex h-14 w-24 shrink-0 items-center justify-center border-2 border-black bg-[var(--surface)] text-[12px] font-semibold tabular-nums text-[var(--foreground)] dark:border-white ${tier.previewClass}`}
                >
                  {tier.value}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="font-mono text-[11.5px] text-[#0077A8] dark:text-[#14C3FF]">
                    var({tier.token})
                  </div>
                  <p className="text-[12px] leading-relaxed text-[var(--muted)]">{tier.usage}</p>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Live Component Comparison */}
      <section className="hero-surface rounded-[6px] border border-[var(--merach-gray-3)]/70 p-5 space-y-4">
        <div>
          <h3 className="text-[14.5px] font-semibold tracking-[-0.01em] text-[var(--foreground)]">
            组件实景对照：等高按钮（4px）× 胶囊输入（200px）× 徽标（4px）
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
            所有按钮内置 <code className="text-[11.5px]">border: 1px solid transparent</code>，确保实心与描边按钮并排 0px 高度差。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Light surface */}
          <div className="space-y-3 rounded-[6px] border border-[var(--merach-gray-3)] bg-white p-5 text-black">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-[#5F646A]">浅色页面表面 · 4px CTA & 200px 订阅框</span>
              <Tag intent="brand" variant="solid" size="sm">新品 4px</Tag>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary">Explore Now</Button>
              <Button variant="outline">Learn More</Button>
              <Button variant="brand">Start Training</Button>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Input shape="pill" placeholder="Enter your email for 10% off..." className="flex-1" />
              <Button variant="primary" shape="pill" size="md">Subscribe</Button>
            </div>
          </div>

          {/* Dark Hero surface */}
          <div className="space-y-3 rounded-[6px] bg-[#040507] p-5 text-white">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-white/60">深色 Hero / 3D 展台 · 实心白与透明描边并排</span>
              <span className="rounded-[4px] bg-white/12 px-2 py-0.5 text-[11px] font-medium text-white">
                0px 高度差
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="white">Shop Now</Button>
              <Button variant="outline-white">Watch Film</Button>
              <Button variant="brand">3D Preview</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Tag shape="pill" variant="outline" className="border-white/25 text-white/85">Rower Q1S</Tag>
              <Tag shape="pill" variant="outline" className="border-white/25 text-white/85">Ultra 4D</Tag>
              <Tag shape="pill" variant="outline" className="border-white/25 text-white/85">Treadmill</Tag>
            </div>
          </div>
        </div>
      </section>

      {/* Do / Don't */}
      <section className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <div className="hero-surface rounded-[6px] border border-emerald-500/25 p-5">
          <div className="text-[12px] font-semibold text-emerald-700 dark:text-emerald-400">✓ 推荐做法 Do</div>
          <ul className="mt-2.5 space-y-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
            <li>• 页面级主按钮、表单提交、产品卡行动栏统一使用 <strong className="text-[var(--foreground)]">4px</strong> 圆角。</li>
            <li>• 卡片外层 <strong className="text-[var(--foreground)]">6px</strong>、内嵌媒体或角标 <strong className="text-[var(--foreground)]">4px</strong>，遵守内圆角 ≤ 外圆角。</li>
            <li>• 搜索弹窗输入、邮件订阅框与 Toast 统一使用 <strong className="text-[var(--foreground)]">200px</strong> 胶囊形态。</li>
          </ul>
        </div>
        <div className="hero-surface rounded-[6px] border border-[#E53935]/25 p-5">
          <div className="text-[12px] font-semibold text-[#C62828] dark:text-[#FF6B66]">✕ 避免做法 Don&apos;t</div>
          <ul className="mt-2.5 space-y-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
            <li>• 避免将常规 CTA 按钮默认设为全圆角胶囊（会削弱 Merach 专业器械的利落气质）。</li>
            <li>• 避免在卡片上使用 16px–24px 大圆角（16px 仅限 Dialog 强浮层弹窗）。</li>
            <li>• 避免实心按钮省略透明 1px 边框，导致与描边按钮并排出现 2px 高度抖动。</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 2. Layout 布局与断点规范 (atom-layout)
 * -------------------------------------------------------------------------- */
const BREAKPOINTS = [
  { tier: '超大桌面', range: '≥ 1920px', cols: '12 栏 / 最大 1600px 居中', pad: '160px', gap: '16px', note: '上限锁定，避免内容在 4K 屏过度拉伸' },
  { tier: '流式桌面（核心）', range: '1280px – 1919px', cols: '12 栏流式缩放', pad: 'clamp(32px, 8.33vw, 160px)', gap: 'clamp(12px, 0.83vw, 16px)', note: '1440 / 1366 / 1280 无阶跃平滑过渡' },
  { tier: '紧凑桌面 / 横屏平板', range: '1025px – 1279px', cols: '12 栏紧凑', pad: '32px', gap: '12px', note: '导航字号与搜索图标压缩适配' },
  { tier: '平板', range: '768px – 1024px', cols: '8 栏 / 2 列卡片', pad: '24px', gap: '16px', note: '抽屉导航切换，Category 改为双列' },
  { tier: '移动端', range: '≤ 767px (390px)', cols: '4 栏 / 单列堆叠', pad: '16px', gap: '12px', note: '所有可点击热区 ≥ 44×44px' },
] as const;

const RHYTHM_TOKENS = [
  { token: '--container-max', formula: '1600px', at1440: '1600px', desc: '全站内容最大安全宽' },
  { token: '--container-pad', formula: 'clamp(32px, 8.3333vw, 160px)', at1440: '120px', desc: '页面左右安全边距' },
  { token: '--section-pt', formula: 'clamp(64px, calc(12.5vw - 80px), 160px)', at1440: '100px', desc: '区块上方大留白节奏' },
  { token: '--section-gap', formula: 'clamp(22px, 2.0833vw, 40px)', at1440: '30px', desc: '区块标题与内容区间距' },
  { token: '--grid-gap', formula: 'clamp(12px, 0.8333vw, 16px)', at1440: '12px', desc: '栅格列间距' },
] as const;

export const LayoutSpecView: React.FC = () => {
  const [viewport, setViewport] = useState(1440);

  const computedPad =
    viewport <= 767
      ? 16
      : viewport <= 1024
        ? 24
        : viewport < 1280
          ? 32
          : Math.round(Math.min(160, Math.max(32, viewport * 0.083333)));

  const computedSectionPt =
    viewport <= 767
      ? 48
      : Math.round(Math.min(160, Math.max(64, viewport * 0.125 - 80)));

  const computedGap =
    viewport <= 767
      ? 12
      : viewport <= 1024
        ? 16
        : Math.round(Math.min(16, Math.max(12, viewport * 0.008333)));

  const cols = viewport <= 767 ? 4 : viewport <= 1024 ? 8 : 12;
  const tierName =
    viewport >= 1920
      ? '超大桌面 (≥1920px)'
      : viewport >= 1280
        ? '流式桌面 (1280–1919px)'
        : viewport >= 1025
          ? '紧凑桌面 (1025–1279px)'
          : viewport >= 768
            ? '平板端 (768–1024px)'
            : '移动端 (≤767px)';

  return (
    <div className="space-y-6">
      {/* Interactive Fluid Viewport Simulator */}
      <section className="hero-surface rounded-[6px] border border-[var(--merach-gray-3)]/70 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#14C3FF]/12 px-2 py-0.5 text-[11.5px] font-medium text-[#0077A8] dark:text-[#14C3FF]">
              <Maximize2 className="h-3 w-3" />
              <span>1280–1920px 流式布局引擎</span>
            </div>
            <h2 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              实时断点与流式间距计算器
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { w: 390, label: '390 MO', Icon: Smartphone },
              { w: 768, label: '768 Pad', Icon: Tablet },
              { w: 1280, label: '1280 PC', Icon: Monitor },
              { w: 1440, label: '1440 PC', Icon: Monitor },
              { w: 1920, label: '1920 Max', Icon: Monitor },
            ].map(({ w, label, Icon }) => (
              <button
                key={w}
                type="button"
                onClick={() => setViewport(w)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[11.5px] font-medium tabular-nums transition-colors ${
                  viewport === w
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-[var(--merach-gray-3)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Slider */}
        <div className="flex flex-wrap items-center gap-4 rounded-[6px] bg-[var(--background)] px-4 py-3">
          <span className="text-[12.5px] font-medium text-[var(--muted)]">模拟视口宽度</span>
          <input
            type="range"
            min={390}
            max={1920}
            step={10}
            value={viewport}
            onChange={(e) => setViewport(Number(e.target.value))}
            aria-label="模拟视口宽度"
            className="min-w-[180px] flex-1 accent-[#14C3FF]"
          />
          <span className="rounded-[4px] bg-black px-2.5 py-0.5 font-mono text-[12.5px] font-semibold text-white tabular-nums dark:bg-white dark:text-black">
            {viewport}px
          </span>
          <span className="text-[12px] font-medium text-[#0077A8] dark:text-[#14C3FF]">{tierName}</span>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: '栅格列数', value: `${cols} Cols` },
            { label: '左右安全边距', value: `${computedPad}px` },
            { label: '区块顶距', value: `${computedSectionPt}px` },
            { label: '列间距 Gap', value: `${computedGap}px` },
          ].map((m) => (
            <div key={m.label} className="rounded-[6px] bg-[var(--background)] p-3.5">
              <div className="text-[11.5px] text-[var(--muted)]">{m.label}</div>
              <div className="mt-1 text-[18px] font-semibold tracking-tight tabular-nums text-[var(--foreground)]">
                {m.value}
              </div>
            </div>
          ))}
        </div>

        {/* Visual Grid Preview */}
        <div className="rounded-[6px] border border-[var(--merach-gray-3)]/70 bg-[var(--background)] p-3">
          <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--muted)] tabular-nums">
            <span>安全边距 {computedPad}px</span>
            <span>内容区（最大 1600px · {cols} 列）</span>
            <span>安全边距 {computedPad}px</span>
          </div>
          <div
            className="grid h-16 transition-all"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: `${Math.max(4, Math.round(computedGap / 2))}px`,
              paddingInline: `${Math.min(48, Math.round(computedPad / 3))}px`,
            }}
          >
            {Array.from({ length: cols }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-center rounded-[4px] bg-[#14C3FF]/16 font-mono text-[10px] font-medium text-[#0077A8] dark:text-[#14C3FF]"
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5 Breakpoints Table */}
      <section className="hero-surface overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)]/70">
        <div className="border-b border-[var(--separator)] px-5 py-4">
          <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">五档响应式断点规范</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--separator)] text-[var(--muted)]">
                <th className="px-5 py-2.5 font-medium">档位</th>
                <th className="px-5 py-2.5 font-medium">视口区间</th>
                <th className="px-5 py-2.5 font-medium">栅格策略</th>
                <th className="px-5 py-2.5 font-medium">左右边距</th>
                <th className="px-5 py-2.5 font-medium">说明</th>
              </tr>
            </thead>
            <tbody>
              {BREAKPOINTS.map((bp) => (
                <tr key={bp.tier} className="border-b border-[var(--separator)] last:border-b-0">
                  <td className="px-5 py-3 font-medium text-[var(--foreground)]">{bp.tier}</td>
                  <td className="px-5 py-3 font-mono text-[11.5px] tabular-nums text-[#0077A8] dark:text-[#14C3FF]">
                    {bp.range}
                  </td>
                  <td className="px-5 py-3 text-[var(--foreground)]/85">{bp.cols}</td>
                  <td className="px-5 py-3 font-mono text-[11.5px] text-[var(--muted)]">{bp.pad}</td>
                  <td className="px-5 py-3 text-[var(--muted)]">{bp.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Fluid Rhythm Tokens */}
      <section className="hero-surface overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)]/70">
        <div className="border-b border-[var(--separator)] px-5 py-4">
          <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">流式间距与节奏 CSS Tokens</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--separator)] text-[var(--muted)]">
                <th className="px-5 py-2.5 font-medium">Token</th>
                <th className="px-5 py-2.5 font-medium">表达式</th>
                <th className="px-5 py-2.5 font-medium">@1440px 实算</th>
                <th className="px-5 py-2.5 font-medium">用途</th>
              </tr>
            </thead>
            <tbody>
              {RHYTHM_TOKENS.map((t) => (
                <tr key={t.token} className="border-b border-[var(--separator)] last:border-b-0">
                  <td className="px-5 py-2.5">
                    <CopyChip value={`var(${t.token})`} label={t.token} />
                  </td>
                  <td className="px-5 py-2.5 font-mono text-[11.5px] text-[#0077A8] dark:text-[#14C3FF]">{t.formula}</td>
                  <td className="px-5 py-2.5 font-mono text-[12px] tabular-nums text-[var(--foreground)]">{t.at1440}</td>
                  <td className="px-5 py-2.5 text-[var(--muted)]">{t.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 3. Effects 效果、层级与动效规范 (atom-effects)
 * -------------------------------------------------------------------------- */
const Z_LAYERS = [
  { layer: '2 – 10', name: '媒体叠层与悬浮角标', usage: 'Hero 渐变遮罩、ProductCard 左上角角标、视频播放控制条' },
  { layer: '60', name: '吸顶导航栏 Sticky Header', usage: '桌面与移动端顶部主导航（scrolled 后启用 backdrop-filter: blur(12px)）' },
  { layer: '100', name: '模态框与抽屉 Backdrop', usage: 'Dialog 弹窗、Drawer 侧边/底部抽屉、Search 全局搜索浮层' },
  { layer: '120', name: '全局 Toast 反馈', usage: '黑底白字 200px 胶囊轻提示（最高视觉层级，自动消隐）' },
] as const;

export const EffectsSpecView: React.FC = () => {
  const [motionPlaying, setMotionPlaying] = useState(false);

  return (
    <div className="space-y-6">
      {/* Shadows & Glass Gallery */}
      <section className="hero-surface rounded-[6px] border border-[var(--merach-gray-3)]/70 p-5 space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#14C3FF]/12 px-2 py-0.5 text-[11.5px] font-medium text-[#0077A8] dark:text-[#14C3FF]">
            <Sparkles className="h-3 w-3" />
            <span>阴影 · 毛玻璃 · 光效约束</span>
          </div>
          <h2 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
            四级空间景深与表面材质
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Card Hover / Explicit Elevation */}
          <div className="rounded-[6px] bg-[var(--background)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[var(--foreground)]">卡片投影 Card Shadow（默认无阴影）</span>
              <CopyChip value="0 4px 16px 0 rgba(156, 164, 172, 0.3)" label="复制阴影" />
            </div>
            <div className="flex h-24 items-center justify-center">
              <div className="merach-card-hover-shadow flex h-16 w-full max-w-[260px] cursor-pointer items-center justify-center rounded-[6px] border border-[var(--merach-gray-3)]/70 bg-[var(--surface)] text-[12.5px] font-medium text-[var(--foreground)] motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:hover:-translate-y-[3px]">
                静置无阴影 · PC 悬浮浮现投影
              </div>
            </div>
            <div className="font-mono text-[11px] leading-relaxed text-[var(--muted)]">
              X:0 Y:4 模糊:16 扩展:0 · #9CA4AC 30% · 0 4px 16px 0 rgba(156, 164, 172, 0.3)（仅 PC 悬浮或 shadow=&quot;always&quot; 启用）
            </div>
          </div>

          {/* Modal Elevation */}
          <div className="rounded-[6px] bg-[var(--background)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[var(--foreground)]">模态强投影 Modal Shadow</span>
              <CopyChip value="0 24px 60px rgba(0, 0, 0, 0.24)" label="复制阴影" />
            </div>
            <div className="flex h-24 items-center justify-center">
              <div className="flex h-16 w-full max-w-[240px] items-center justify-center rounded-[16px] bg-[var(--overlay)] text-[12.5px] font-medium text-[var(--foreground)] shadow-[0_24px_60px_rgba(0,0,0,0.24)]">
                Dialog · 16px 圆角强浮层
              </div>
            </div>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              border-radius: 16px · box-shadow: 0 24px 60px rgba(0,0,0,0.24)
            </div>
          </div>

          {/* Sticky Header Blur */}
          <div className="rounded-[6px] bg-[var(--background)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[var(--foreground)]">吸顶导航毛玻璃 Header Glass</span>
              <CopyChip value="backdrop-filter: blur(12px)" label="blur(12px)" />
            </div>
            <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-[6px] bg-gradient-to-r from-[#040507] via-[#0d2233] to-[#14C3FF]/70 p-3">
              <div className="flex w-full items-center justify-between rounded-[4px] border border-white/15 bg-black/55 px-3.5 py-2.5 text-[12px] font-medium text-white backdrop-blur-[12px]">
                <span>MERACH</span>
                <span className="text-white/70">scrolled · rgba(0,0,0,0.72)</span>
              </div>
            </div>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              backdrop-filter: blur(12px) · outline-white button: blur(2px)
            </div>
          </div>

          {/* 3D Studio Dark Vignette */}
          <div className="rounded-[6px] bg-[var(--background)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[var(--foreground)]">3D 暗黑展台光晕 Studio Dark</span>
              <CopyChip value="#040507" label="#040507" />
            </div>
            <div
              className="flex h-24 items-center justify-center rounded-[6px] text-[12.5px] font-medium text-white"
              style={{
                background:
                  'radial-gradient(65% 65% at 50% 45%, rgba(20,195,255,0.22) 0%, rgba(4,5,7,0.96) 72%), #040507',
              }}
            >
              #040507 + 星河蓝核心径向光
            </div>
            <div className="font-mono text-[11px] text-[var(--muted)]">
              用于全沉浸式 3D 硬件交互展台与暗黑产品大片
            </div>
          </div>
        </div>
      </section>

      {/* Motion Curves + Focus Ring */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="hero-surface rounded-[6px] border border-[var(--merach-gray-3)]/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">动效曲线 Motion Curves</h3>
              <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                短促反馈 0.2s ease · 卡片与浮层 0.35s 弹性减速
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setMotionPlaying((v) => !v)}>
              {motionPlaying ? '复位' : '触发演示'}
            </Button>
          </div>
          <div className="space-y-3">
            {[
              { label: '--transition-fast', spec: '0.2s ease', transition: 'transform 0.2s ease' },
              {
                label: '--transition-med',
                spec: '0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              },
            ].map((m) => (
              <div key={m.label} className="rounded-[6px] bg-[var(--background)] p-3">
                <div className="mb-2 flex items-center justify-between text-[11.5px]">
                  <span className="font-mono font-medium text-[var(--foreground)]">{m.label}</span>
                  <span className="font-mono text-[var(--muted)]">{m.spec}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--default)] p-0.5">
                  <div
                    className="h-full w-10 rounded-full bg-[#14C3FF]"
                    style={{
                      transition: m.transition,
                      transform: motionPlaying ? 'translateX(180px)' : 'translateX(0px)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Focus-Visible Accessibility Ring */}
        <div className="hero-surface rounded-[6px] border border-[var(--merach-gray-3)]/70 p-5 space-y-4">
          <div>
            <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">键盘焦点环 Focus-Visible</h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              全站交互元素禁用默认浏览器虚线，统一星河蓝 2px 外描边
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 rounded-[6px] bg-[var(--background)] p-5">
            <span className="inline-flex h-10 items-center rounded-[4px] bg-black px-5 text-[13.5px] font-medium text-white outline-2 outline-offset-2 outline-[#14C3FF] dark:bg-white dark:text-black">
              Focused CTA
            </span>
            <span className="inline-flex h-10 items-center rounded-[200px] border border-[#14C3FF] bg-[var(--merach-gray-1)] px-4 text-[13px] text-[var(--muted)] ring-2 ring-[#14C3FF]/20">
              Focused Search Input
            </span>
          </div>
          <div className="font-mono text-[11.5px] text-[#0077A8] dark:text-[#14C3FF]">
            {`:focus-visible { outline: 2px solid #14C3FF; outline-offset: 2px; }`}
          </div>
        </div>
      </section>

      {/* Z-Index Stack */}
      <section className="hero-surface overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)]/70">
        <div className="flex items-center gap-2 border-b border-[var(--separator)] px-5 py-4">
          <Layers className="h-4 w-4 text-[var(--muted)]" />
          <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">Z-Index 四级层级栈</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--separator)] text-[var(--muted)]">
                <th className="px-5 py-2.5 font-medium">z-index</th>
                <th className="px-5 py-2.5 font-medium">层级名称</th>
                <th className="px-5 py-2.5 font-medium">典型应用</th>
              </tr>
            </thead>
            <tbody>
              {Z_LAYERS.map((z) => (
                <tr key={z.layer} className="border-b border-[var(--separator)] last:border-b-0">
                  <td className="px-5 py-3 font-mono text-[12px] font-semibold tabular-nums text-[#0077A8] dark:text-[#14C3FF]">
                    {z.layer}
                  </td>
                  <td className="px-5 py-3 font-medium text-[var(--foreground)]">{z.name}</td>
                  <td className="px-5 py-3 text-[var(--muted)]">{z.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
