const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Monitor,
  Smartphone,
} from 'lucide-react';

type PreviewBg = 'white' | 'canvas' | 'dark';

interface LogoAssetCardProps {
  title: string;
  subtitle: string;
  usage: string;
  dimensions: string;
  downloadHref: string;
  downloadName: string;
  previewBg: PreviewBg;
  invertOnDark?: boolean;
  forceLightCanvas?: boolean;
  children: React.ReactNode;
}

const LogoAssetCard: React.FC<LogoAssetCardProps> = ({
  title,
  subtitle,
  usage,
  dimensions,
  downloadHref,
  downloadName,
  previewBg,
  invertOnDark = false,
  forceLightCanvas = false,
  children,
}) => {
  const [copied, setCopied] = useState(false);
  const effectiveBg: PreviewBg = forceLightCanvas ? 'white' : previewBg;

  const stageBgClass =
    effectiveBg === 'dark'
      ? 'bg-[#0c0c0e] border-white/10'
      : effectiveBg === 'canvas'
        ? 'bg-[#f4f4f6] border-[var(--border)] dark:bg-[#1a1a1f]'
        : 'bg-white border-[var(--border)]';

  const handleCopyPath = () => {
    navigator.clipboard?.writeText(downloadHref).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="hero-surface flex flex-col overflow-hidden rounded-[16px]">
      <div
        className={`relative flex h-[176px] items-center justify-center border-b px-8 py-6 transition-colors duration-200 ${stageBgClass}`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              effectiveBg === 'dark'
                ? 'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)'
                : 'radial-gradient(rgba(24,24,27,0.12) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <div
          className={`relative z-10 flex h-full w-full items-center justify-center transition-all duration-200 ${
            effectiveBg === 'dark' && invertOnDark ? 'brightness-0 invert' : ''
          }`}
        >
          {children}
        </div>
        <span
          className={`absolute bottom-2.5 right-3 rounded-md px-1.5 py-0.5 font-mono text-[10.5px] ${
            effectiveBg === 'dark'
              ? 'bg-white/10 text-white/65'
              : 'bg-black/[0.04] text-[#71717a]'
          }`}
        >
          {dimensions}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--foreground)]">{title}</h3>
              <div className="mt-0.5 text-[11.5px] text-[var(--muted)]">{subtitle}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyPath}
                title="复制资源路径"
                className="hero-pill flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <a
                href={downloadHref}
                download={downloadName}
                title="下载原始 SVG"
                className="hero-pill inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium text-[var(--foreground)]"
              >
                <Download className="h-3 w-3 text-[var(--muted)]" />
                <span>SVG</span>
              </a>
            </div>
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--muted)]">{usage}</p>
        </div>
      </div>
    </div>
  );
};

export const LogoSpecView: React.FC = () => {
  const [previewBg, setPreviewBg] = useState<PreviewBg>('white');
  const [videoOrientation, setVideoOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [videoVariant, setVideoVariant] = useState<'wordmark' | 'symbol'>('wordmark');

  return (
    <div className="space-y-11">
      {/* Global Stage Background Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[var(--surface)] px-4 py-3 shadow-[var(--surface-shadow)]">
        <div className="text-[13px] text-[var(--muted)]">
          预览画布底色（单色标识在深色模式下自动展示反白效果）
        </div>
        <div className="inline-flex rounded-full bg-[var(--default)] p-1">
          {(
            [
              { id: 'white', label: '纯白底' },
              { id: 'canvas', label: '柔和灰' },
              { id: 'dark', label: '深黑反白' },
            ] as const
          ).map((bg) => (
            <button
              key={bg.id}
              type="button"
              onClick={() => setPreviewBg(bg.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-all ${
                previewBg === bg.id
                  ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                  : 'text-[var(--muted)] hover:text-[var(--foreground)]'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. 核心标准标识 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            1. 核心标准标识
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            导出自 Figma「LOGO-终版」矢量源文件，包含英文标准字、中文标准字、品牌图形标志与中英上下组合标。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LogoAssetCard
            title="英文标准字 · MERACH"
            subtitle="Primary English Wordmark"
            usage="适用于品牌官网导航栏、海外站、App 顶部标识及硬件产品丝印等主视觉场景。"
            dimensions="870.7 × 112.5"
            downloadHref={asset('/assets/logo/logo-en.svg')}
            downloadName="merach-logo-en.svg"
            previewBg={previewBg}
            invertOnDark
          >
            <img
              src={asset('/assets/logo/logo-en.svg')}
              alt="MERACH 英文标准字"
              className="max-h-[36px] max-w-[230px] w-auto object-contain"
            />
          </LogoAssetCard>

          <LogoAssetCard
            title="中文标准字 · 麦瑞克"
            subtitle="Primary Chinese Wordmark"
            usage="适用于国内电商旗舰店、中文官网活动主图、线下门店及中文传播物料。"
            dimensions="607.6 × 142.6"
            downloadHref={asset('/assets/logo/logo-cn.svg')}
            downloadName="merach-logo-cn.svg"
            previewBg={previewBg}
            invertOnDark
          >
            <img
              src={asset('/assets/logo/logo-cn.svg')}
              alt="麦瑞克 中文标准字"
              className="max-h-[48px] max-w-[210px] w-auto object-contain"
            />
          </LogoAssetCard>

          <LogoAssetCard
            title="品牌图形标志 · Symbol"
            subtitle="Brand Icon Mark"
            usage="由动感折角与飞翼形态构成，日常海报与界面中以星河蓝（#14C3FF）与字形标捆绑使用。"
            dimensions="303.8 × 180"
            downloadHref={asset('/assets/logo/logo-symbol.svg')}
            downloadName="merach-logo-symbol.svg"
            previewBg={previewBg}
            invertOnDark
          >
            <img
              src={asset('/assets/logo/logo-symbol.svg')}
              alt="Merach 图形标志"
              className="max-h-[66px] w-auto object-contain"
            />
          </LogoAssetCard>

          <LogoAssetCard
            title="中英上下组合标 · 麦瑞克 MERACH"
            subtitle="Stacked Bilingual Lockup"
            usage="中英文黄金比例锁定组合，适用于产品外包装、品牌画册、展板及正式背书场合。"
            dimensions="436 × 180.5"
            downloadHref={asset('/assets/logo/logo-stacked-cn.svg')}
            downloadName="merach-logo-stacked-cn.svg"
            previewBg={previewBg}
            invertOnDark
          >
            <div className="relative w-[176px]" style={{ aspectRatio: '436 / 180.52' }}>
              <img
                src={asset('/assets/logo/logo-stacked-cn.svg')}
                alt="麦瑞克"
                className="absolute left-[0.15%] top-0 h-[56.61%] w-[99.85%] object-contain"
              />
              <img
                src={asset('/assets/logo/logo-stacked-en.svg')}
                alt="MERACH"
                className="absolute bottom-0 left-0 h-[30.92%] w-[99.09%] object-contain"
              />
            </div>
          </LogoAssetCard>
        </div>
      </section>

      {/* 2. 正常情况下的捆绑使用比例规范 (From 品牌基础规范 26:605) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            2. 正常情况下的标准捆绑比例
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            在海报、KV、官网及营销物料中，字形 LOGO 与星河蓝图形 LOGO 须成对捆绑出现（如左上文字 + 右上图形，或居中文字 + 底部图形），并严格遵循高度比例。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {/* English Pairing Rule: 1.25x */}
          <div className="hero-surface rounded-[16px] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[14.5px] font-semibold text-[var(--foreground)]">
                  英文标准字 + 图形标捆绑规范
                </div>
                <div className="mt-0.5 text-[12.5px] text-[var(--muted)]">
                  使用时，英文字形 LOGO 须与图形 LOGO 捆绑使用
                </div>
              </div>
              <span className="rounded-full bg-[#14C3FF]/15 px-3 py-1 font-mono text-[12px] font-semibold text-[#0284C7] dark:text-[#14C3FF]">
                图形高度 = 英文字形高度 × 1.25
              </span>
            </div>

            <div className="flex flex-col items-center justify-around gap-6 rounded-[12px] border border-[var(--border)] bg-white px-6 py-7 sm:flex-row">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 border-y border-dashed border-[#006FEE]/40 py-1">
                  <img
                    src={asset('/assets/logo/logo-en.svg')}
                    alt="MERACH"
                    className="h-[24px] w-auto object-contain"
                  />
                </div>
                <span className="font-mono text-[11px] text-[#71717a]">高度基准 1.0x</span>
              </div>

              <span className="text-[20px] font-light text-[#a1a1aa]">+</span>

              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 border-y border-dashed border-[#14C3FF]/70 py-1">
                  <span
                    className="inline-block h-[30px] w-[51px] bg-[#14C3FF]"
                    style={{
                      WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                      maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                      WebkitMaskSize: 'contain',
                      maskSize: 'contain',
                      WebkitMaskRepeat: 'no-repeat',
                      maskRepeat: 'no-repeat',
                      WebkitMaskPosition: 'center',
                      maskPosition: 'center',
                    }}
                    aria-label="星河蓝图形标"
                  />
                </div>
                <span className="font-mono text-[11px] font-medium text-[#0284C7]">
                  高度比例 1.25x · #14C3FF
                </span>
              </div>
            </div>
          </div>

          {/* Chinese Pairing Rule: 1.1x */}
          <div className="hero-surface rounded-[16px] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[14.5px] font-semibold text-[var(--foreground)]">
                  中文标准字 + 图形标捆绑规范
                </div>
                <div className="mt-0.5 text-[12.5px] text-[var(--muted)]">
                  使用时，中文字形 LOGO 须与图形 LOGO 捆绑使用
                </div>
              </div>
              <span className="rounded-full bg-[#14C3FF]/15 px-3 py-1 font-mono text-[12px] font-semibold text-[#0284C7] dark:text-[#14C3FF]">
                图形高度 = 中文字形高度 × 1.1
              </span>
            </div>

            <div className="flex flex-col items-center justify-around gap-6 rounded-[12px] border border-[var(--border)] bg-white px-6 py-7 sm:flex-row">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 border-y border-dashed border-[#006FEE]/40 py-1">
                  <img
                    src={asset('/assets/logo/logo-cn.svg')}
                    alt="麦瑞克"
                    className="h-[30px] w-auto object-contain"
                  />
                </div>
                <span className="font-mono text-[11px] text-[#71717a]">高度基准 1.0x</span>
              </div>

              <span className="text-[20px] font-light text-[#a1a1aa]">+</span>

              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 border-y border-dashed border-[#14C3FF]/70 py-1">
                  <span
                    className="inline-block h-[33px] w-[56px] bg-[#14C3FF]"
                    style={{
                      WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                      maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                      WebkitMaskSize: 'contain',
                      maskSize: 'contain',
                      WebkitMaskRepeat: 'no-repeat',
                      maskRepeat: 'no-repeat',
                      WebkitMaskPosition: 'center',
                      maskPosition: 'center',
                    }}
                    aria-label="星河蓝图形标"
                  />
                </div>
                <span className="font-mono text-[11px] font-medium text-[#0284C7]">
                  高度比例 1.1x · #14C3FF
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 特殊情况组合 LOGO & NSTC 联名标 (From 品牌基础规范 26:606) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            3. 特殊情况下的组合 LOGO 与联名背书
          </h2>
          <div className="mt-2 flex items-start gap-2.5 rounded-[12px] border border-amber-500/25 bg-amber-500/[0.08] px-3.5 py-2.5 text-[12.5px] text-amber-800 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              规范约束：在极少数应用场景下，才会使用本节中的组合 LOGO（左右横排 / 上下居中 / 体育·训练局联名）。不得随意滥用，须遵循规范严格执行。
            </span>
          </div>
        </div>

        {/* Horizontal & Vertical Lockup Demonstrations */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="hero-surface rounded-[16px] p-5">
            <div className="mb-3 text-[13px] font-semibold text-[var(--foreground)]">
              英文组合形态（横排 / 上下）
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="flex h-[84px] items-center justify-center gap-2.5 rounded-[12px] border border-[var(--border)] bg-white px-4">
                <span
                  className="inline-block h-[22px] w-[37px] shrink-0 bg-[#14C3FF]"
                  style={{
                    WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    WebkitMaskSize: 'contain',
                    maskSize: 'contain',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    maskPosition: 'center',
                  }}
                />
                <img src={asset('/assets/logo/logo-en.svg')} alt="MERACH" className="h-[17px] w-auto" />
              </div>
              <div className="flex h-[96px] flex-col items-center justify-center gap-2 rounded-[12px] border border-[var(--border)] bg-white px-4">
                <span
                  className="inline-block h-[24px] w-[40px] bg-[#14C3FF]"
                  style={{
                    WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    WebkitMaskSize: 'contain',
                    maskSize: 'contain',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    maskPosition: 'center',
                  }}
                />
                <img src={asset('/assets/logo/logo-en.svg')} alt="MERACH" className="h-[18px] w-auto" />
              </div>
            </div>
          </div>

          <div className="hero-surface rounded-[16px] p-5">
            <div className="mb-3 text-[13px] font-semibold text-[var(--foreground)]">
              中文组合形态（横排 / 上下）
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="flex h-[84px] items-center justify-center gap-2.5 rounded-[12px] border border-[var(--border)] bg-white px-4">
                <span
                  className="inline-block h-[24px] w-[40px] shrink-0 bg-[#14C3FF]"
                  style={{
                    WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    WebkitMaskSize: 'contain',
                    maskSize: 'contain',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    maskPosition: 'center',
                  }}
                />
                <img src={asset('/assets/logo/logo-cn.svg')} alt="麦瑞克" className="h-[22px] w-auto" />
              </div>
              <div className="flex h-[96px] flex-col items-center justify-center gap-2 rounded-[12px] border border-[var(--border)] bg-white px-4">
                <span
                  className="inline-block h-[24px] w-[40px] bg-[#14C3FF]"
                  style={{
                    WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                    WebkitMaskSize: 'contain',
                    maskSize: 'contain',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    maskPosition: 'center',
                  }}
                />
                <img src={asset('/assets/logo/logo-cn.svg')} alt="麦瑞克" className="h-[24px] w-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* NSTC Official Partner Lockups */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LogoAssetCard
            title="训练局联名标 · 中文版"
            subtitle="NSTC × 麦瑞克 合作伙伴"
            usage="适用于国内新品发布会、电商详情页权威背书区块与线下体验店物料。"
            dimensions="601.5 × 257.1"
            downloadHref={asset('/assets/logo/logo-lockup-cn.svg')}
            downloadName="merach-nstc-lockup-cn.svg"
            previewBg={previewBg}
            forceLightCanvas
          >
            <img
              src={asset('/assets/logo/logo-lockup-cn.svg')}
              alt="体育·训练局合作伙伴 麦瑞克"
              className="max-h-[112px] max-w-[260px] w-auto object-contain"
            />
          </LogoAssetCard>

          <LogoAssetCard
            title="训练局联名标 · 英文版"
            subtitle="NSTC × MERACH 合作伙伴"
            usage="适用于国际传播、英文产品包装背书及国际化官网页面展示。"
            dimensions="719.9 × 261.6"
            downloadHref={asset('/assets/logo/logo-lockup-en.svg')}
            downloadName="merach-nstc-lockup-en.svg"
            previewBg={previewBg}
            forceLightCanvas
          >
            <img
              src={asset('/assets/logo/logo-lockup-en.svg')}
              alt="体育·训练局合作伙伴 MERACH"
              className="max-h-[108px] max-w-[280px] w-auto object-contain"
            />
          </LogoAssetCard>
        </div>
      </section>

      {/* 4. 品牌社媒头像与 App 图标 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            4. 品牌社媒头像与 App 多形态图标
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            采用深黑底色搭配 Merach 星河蓝（#14C3FF）图形标，提供方形、圆角矩形与圆形三种标准容器形态。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              title: '方形标准标',
              sub: 'Square · 1:1',
              desc: '适用于桌面快捷图标、方形展示位及平台自动裁切源图。',
              src: asset('/assets/logo/logo-app-square.svg'),
              file: 'merach-app-square.svg',
            },
            {
              title: '圆角应用图标',
              sub: 'Rounded · App Icon',
              desc: '适用于 iOS / Android 应用商店、官网下载引导与系统卡片。',
              src: asset('/assets/logo/logo-app-rounded.svg'),
              file: 'merach-app-rounded.svg',
            },
            {
              title: '圆形头像图标',
              sub: 'Circle · Avatar',
              desc: '适用于公众号、小红书、抖音等社媒官方账号与客服头像。',
              src: asset('/assets/logo/logo-app-circle.svg'),
              file: 'merach-app-circle.svg',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="hero-surface flex flex-col overflow-hidden rounded-[16px]"
            >
              <div
                className={`flex h-[150px] items-center justify-center border-b transition-colors ${
                  previewBg === 'dark'
                    ? 'border-white/10 bg-[#141418]'
                    : previewBg === 'canvas'
                      ? 'border-[var(--border)] bg-[#f4f4f6] dark:bg-[#1a1a1f]'
                      : 'border-[var(--border)] bg-white'
                }`}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className="h-[84px] w-[84px] object-contain drop-shadow-sm"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                      {item.title}
                    </div>
                    <a
                      href={item.src}
                      download={item.file}
                      className="hero-pill inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-medium"
                    >
                      <Download className="h-3 w-3 text-[var(--muted)]" />
                      SVG
                    </a>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                    {item.sub} · 200×200
                  </div>
                  <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 品牌符号 - M 辅助图形及裁切规范 (From 品牌基础规范 26:607 & 29:15) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
            5. 品牌符号 · 辅助图形与裁切规范
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--muted)]">
            品牌符号作为背景元素时，可采用局部呈现方式，但须保留字母「M」的核心笔画与识别轮廓，避免过度裁切造成识别模糊。应用时应预留安全距离，避免与人物、文字及产品信息冲突；横版画面建议布局范围控制在 90% 网格内。
          </p>
        </div>

        <LogoAssetCard
          title="M 渐变辅助图形"
          subtitle="Brand Supergraphic · 科技光感（#B4DEFF 渐隐）"
          usage="仅建议用于画面影调与背景氛围延展（科技光感整体占比 ≤ 30%），配合人物或产品主体增强层次感。"
          dimensions="770.7 × 454.9"
          downloadHref={asset('/assets/logo/logo-emblem.svg')}
          downloadName="merach-supergraphic-m.svg"
          previewBg={previewBg}
          forceLightCanvas
        >
          <img
            src={asset('/assets/logo/logo-emblem.svg')}
            alt="Merach M 渐变辅助图形"
            className="max-h-[136px] w-auto object-contain"
          />
        </LogoAssetCard>

        {/* Official 3:4 Application Example Board */}
        <div className="hero-surface overflow-hidden rounded-[16px]">
          <div className="border-b border-[var(--separator)] px-5 py-3.5">
            <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
              3:4 竖版海报裁切与层次应用示意
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              展示 M 辅助图形与人物主体穿插、以及左上 MERACH 字形标 + 右上星河蓝图形标的规范联动
            </div>
          </div>
          <div className="bg-white p-3">
            <img
              src={asset('/assets/logo/supergraphic-3x4-example.png')}
              alt="字母 M 符号裁切与识别一致性 3:4 应用示意"
              className="w-full rounded-[10px] object-contain"
            />
          </div>
        </div>
      </section>

      {/* 6. 视频片尾 Logo 使用示意 (From 品牌基础规范 32:61 / 32:59 / 32:60 / 32:57) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
              6. 视频片尾 Logo 构图规范
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--muted)]">
              官方视频片尾统一使用纯黑背景（#000000）居中定版，支持 16:9 横屏（1920×1080）与 9:16 竖屏（1080×1920）双规格。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full bg-[var(--default)] p-1">
              <button
                type="button"
                onClick={() => setVideoOrientation('landscape')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium transition-all ${
                  videoOrientation === 'landscape'
                    ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                16:9 横屏
              </button>
              <button
                type="button"
                onClick={() => setVideoOrientation('portrait')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium transition-all ${
                  videoOrientation === 'portrait'
                    ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                9:16 竖屏
              </button>
            </div>

            <div className="inline-flex rounded-full bg-[var(--default)] p-1">
              <button
                type="button"
                onClick={() => setVideoVariant('wordmark')}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium transition-all ${
                  videoVariant === 'wordmark'
                    ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                纯白字形版
              </button>
              <button
                type="button"
                onClick={() => setVideoVariant('symbol')}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium transition-all ${
                  videoVariant === 'symbol'
                    ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                星河蓝图形版
              </button>
            </div>
          </div>
        </div>

        <div className="hero-surface flex flex-col items-center rounded-[16px] p-6">
          <div
            className="relative flex items-center justify-center overflow-hidden rounded-[12px] bg-[#000000] shadow-lg transition-all duration-300"
            style={
              videoOrientation === 'landscape'
                ? { width: '100%', maxWidth: '580px', aspectRatio: '16 / 9' }
                : { width: '210px', aspectRatio: '9 / 16' }
            }
          >
            {/* Safe guide crosshairs */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-white/[0.06]" />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px] bg-white/[0.06]" />

            {videoVariant === 'wordmark' ? (
              <img
                src={asset('/assets/merach-wordmark-light.svg')}
                alt="MERACH 视频片尾"
                style={{
                  width: videoOrientation === 'landscape' ? '27.4%' : '48.7%',
                }}
                className="relative z-10 h-auto object-contain"
              />
            ) : (
              <span
                className="relative z-10 inline-block bg-[#14C3FF]"
                style={{
                  width: videoOrientation === 'landscape' ? '10.4%' : '18.5%',
                  aspectRatio: '199.3 / 120',
                  WebkitMaskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                  maskImage: `url(${asset('/assets/logo/logo-symbol.svg')})`,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              />
            )}

            <span className="absolute bottom-2.5 right-3 rounded bg-white/10 px-2 py-0.5 font-mono text-[10.5px] text-white/65">
              {videoOrientation === 'landscape' ? '1920 × 1080' : '1080 × 1920'} ·{' '}
              {videoVariant === 'wordmark' ? 'Logo 526 × 68' : 'Mark 199 × 120'}
            </span>
          </div>
        </div>
      </section>

      {/* 7. 使用规范与禁忌 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="hero-surface rounded-[16px] p-5">
          <div className="flex items-center gap-2 text-[14.5px] font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>推荐用法（Do）</span>
          </div>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--muted)]">
            <li>• 常规场景下字形 LOGO 须与图形标捆绑使用，保持英文 1.25x / 中文 1.1x 高度比例。</li>
            <li>• 始终使用官方导出的矢量 SVG 文件，保证高分屏与印刷清晰度。</li>
            <li>• M 辅助图形作为背景局部裁切时，必须保留核心 V 型弧线轮廓并与文字保持安全距离。</li>
            <li>• 视频片尾采用 #000000 纯黑底居中定版，遵循 526×68（字形）或 199×120（图形）标准尺寸。</li>
          </ul>
        </div>

        <div className="hero-surface rounded-[16px] p-5">
          <div className="flex items-center gap-2 text-[14.5px] font-semibold text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-4 w-4" />
            <span>使用禁忌（Don&apos;t）</span>
          </div>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[var(--muted)]">
            <li>• 禁止随意滥用特殊组合标（横排/上下/联名），仅在规范允许的极少数场景启用。</li>
            <li>• 禁止非等比拉伸、倾斜、镜像翻转或随意修改笔画圆角与字母间距。</li>
            <li>• 禁止在复杂摄影底图上无遮罩直接叠放黑色标准字或破坏 NSTC 联名标比例。</li>
            <li>• 禁止对 M 辅助图形过度裁切，避免丢失字母 M 的品牌识别特征。</li>
          </ul>
        </div>
      </section>
    </div>
  );
};
