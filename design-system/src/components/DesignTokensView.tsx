import React from 'react';
import { ACCENT_PRESETS, type AccentKey } from '../data/navigation';
import { Check } from 'lucide-react';

interface DesignTokensViewProps {
  accent: AccentKey;
  onSelectAccent: (key: AccentKey) => void;
  dark: boolean;
  onToggleDark: () => void;
  hideHeader?: boolean;
}

export const DesignTokensView: React.FC<DesignTokensViewProps> = ({
  accent,
  onSelectAccent,
  dark,
  onToggleDark,
  hideHeader = false,
}) => {
  const surfaceSwatches = [
    { name: '--background', label: 'Canvas 画布底色', hex: dark ? '#0A0A0C' : '#F6F6F6', cssVar: 'var(--background)' },
    { name: '--surface', label: 'Surface 浮起卡片', hex: dark ? '#141417' : '#FFFFFF', cssVar: 'var(--surface)' },
    { name: '--default', label: 'Default 胶囊/选中底色', hex: dark ? '#1F1F24' : '#ECECEE', cssVar: 'var(--default)' },
    { name: '--foreground', label: 'Foreground 主文字', hex: dark ? '#FAFAFA' : '#18181B', cssVar: 'var(--foreground)' },
    { name: '--muted', label: 'Muted 辅助文字', hex: dark ? '#9898A1' : '#71717A', cssVar: 'var(--muted)' },
    { name: '--accent', label: 'Accent 强调主题色', hex: ACCENT_PRESETS.find((p) => p.key === accent)?.color || '#006FEE', cssVar: 'var(--accent)' },
  ];

  return (
    <div className="space-y-8">
      {!hideHeader && (
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.022em] text-[var(--foreground)]">
            颜色与视觉规范
          </h1>
          <p className="mt-2 text-[16px] leading-relaxed text-[var(--muted)]">
            Merach Design System 核心 Design Tokens，遵循「灵活 · 降噪 · 统一」的设计原则。
          </p>
        </div>
      )}

      {/* Live Accent Switcher */}
      <section className="hero-surface rounded-[16px] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--foreground)]">实时主题色预览</h2>
            <p className="text-[13px] text-[var(--muted)]">点击色卡立即在整个文档与组件中生效</p>
          </div>
          <button
            type="button"
            onClick={onToggleDark}
            className="hero-pressable cursor-pointer rounded-full bg-[var(--default)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--foreground)] hover:bg-[var(--default-hover)]"
          >
            当前：{dark ? '暗色模式 (Dark)' : '亮色模式 (Light)'} · 切换
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ACCENT_PRESETS.map((preset) => {
            const active = accent === preset.key;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => onSelectAccent(preset.key)}
                className={`hero-pressable flex cursor-pointer items-center justify-between rounded-[12px] border p-3 text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--muted-subtle)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-5 w-5 rounded-full shadow-inner"
                    style={{ backgroundColor: preset.color }}
                  />
                  <div>
                    <div className="text-[13px] font-medium text-[var(--foreground)]">
                      {preset.label}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      {preset.color}
                    </div>
                  </div>
                </div>
                {active && <Check className="h-4 w-4 text-[var(--accent)]" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Semantic Surface Tokens */}
      <section className="hero-surface rounded-[16px] p-6">
        <h2 className="mb-4 text-[15px] font-semibold text-[var(--foreground)]">核心语义色阶</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {surfaceSwatches.map((s) => (
            <div
              key={s.name}
              className="flex items-center gap-3.5 rounded-[12px] border border-[var(--border)] p-3"
            >
              <div
                className="h-11 w-11 shrink-0 rounded-[10px] border border-black/10 dark:border-white/10"
                style={{ backgroundColor: s.cssVar }}
              />
              <div className="min-w-0">
                <div className="truncate font-mono text-[12.5px] font-medium text-[var(--foreground)]">
                  {s.name}
                </div>
                <div className="text-[12px] text-[var(--muted)]">
                  {s.label} · <span className="font-mono">{s.hex}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Surface Shadow & Radius Spec */}
      <section className="hero-surface rounded-[16px] p-6">
        <h2 className="mb-3 text-[15px] font-semibold text-[var(--foreground)]">标志性微阴影与圆角层级</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[12px] bg-[var(--background)] p-4">
            <div className="text-[12px] font-mono text-[var(--muted)]">--radius</div>
            <div className="mt-1 text-[18px] font-semibold">8px / 12px / 16px</div>
            <div className="mt-1 text-[12px] text-[var(--muted)]">导航项 8px · 表单 12px · 卡片 16px · 按钮胶囊 9999px</div>
          </div>
          <div className="rounded-[12px] bg-[var(--background)] p-4">
            <div className="text-[12px] font-mono text-[var(--muted)]">Typography</div>
            <div className="mt-1 text-[18px] font-semibold">Inter · 30px / 18.75px</div>
            <div className="mt-1 text-[12px] text-[var(--muted)]">紧凑标题字距 (-0.022em)，正文 15px 舒适行高</div>
          </div>
          <div className="rounded-[12px] bg-[var(--background)] p-4">
            <div className="text-[12px] font-mono text-[var(--muted)]">Elevation</div>
            <div className="mt-1 text-[18px] font-semibold">3-Layer Soft Shadow</div>
            <div className="mt-1 text-[12px] text-[var(--muted)]">极低透明度多层叠加，告别生硬边框线</div>
          </div>
        </div>
      </section>
    </div>
  );
};
