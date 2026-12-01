import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Clock, CircleDashed, Eye, FileCheck2 } from 'lucide-react';
import {
  CATALOG_ITEMS,
  LAYER_LABELS,
  getFigmaUrl,
  type ItemStatus,
  type LayerId,
  type SidebarItem,
} from '../data/navigation';
import { ComponentShowcase } from './ComponentShowcase';
import { DesignTokensView } from './DesignTokensView';
import { LogoSpecView } from './LogoSpecView';
import { MerachColorsView } from './MerachColorsView';
import { TypographySpecView } from './TypographySpecView';
import { EffectsSpecView, LayoutSpecView, RadiusSpecView } from './FoundationSpecsView';
import { MERACH_DOC_KEYS, MerachComponentDocs } from './MerachComponentDocs';
import { DOCS_MEDIA_INPUT } from './docs/MerachDocsMediaInput';
import { DOCS_PICKERS } from './docs/MerachDocsPickers';
import { DOCS_FEEDBACK_NAV } from './docs/MerachDocsFeedbackNav';
import { DOCS_ORGANISMS_A } from './docs/MerachDocsOrganismsA';
import { DOCS_ORGANISMS_B } from './docs/MerachDocsOrganismsB';
import type { AccentKey } from '../data/navigation';

/** Doc keys served by the Merach UI component library playground. */
const COMPONENT_DOC_KEYS = new Set<string>(MERACH_DOC_KEYS);

const EXTENDED_DOCS: Record<string, React.FC> = {
  ...DOCS_MEDIA_INPUT,
  ...DOCS_PICKERS,
  ...DOCS_FEEDBACK_NAV,
  ...DOCS_ORGANISMS_A,
  ...DOCS_ORGANISMS_B,
};

export const StatusBadge: React.FC<{ status?: ItemStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  if (!status) return null;

  if (status === 'done') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-emerald-500/12 font-medium text-emerald-700 dark:text-emerald-400 ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[12px]'
        }`}
      >
        {!compact && <CheckCircle2 className="h-3.5 w-3.5" />}
        <span>{compact ? '完成' : '已完成'}</span>
      </span>
    );
  }
  if (status === 'review') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-amber-500/14 font-medium text-amber-700 dark:text-amber-300 ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[12px]'
        }`}
      >
        {!compact && <Eye className="h-3.5 w-3.5" />}
        <span>待审核</span>
      </span>
    );
  }
  if (status === 'in-progress') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] font-medium text-[var(--accent)] ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[12px]'
        }`}
      >
        {!compact && <Clock className="h-3.5 w-3.5" />}
        <span>进行中</span>
      </span>
    );
  }
  if (status === 'documented') {
    if (compact) return null;
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--default)] px-2.5 py-1 text-[12px] font-medium text-[var(--foreground)]">
        <FileCheck2 className="h-3.5 w-3.5 text-[var(--muted)]" />
        <span>已建档</span>
      </span>
    );
  }
  return compact ? (
    <span className="text-[10px] text-[var(--muted-subtle)]">待建</span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--default)] px-2.5 py-1 text-[12px] font-medium text-[var(--muted)]">
      <CircleDashed className="h-3.5 w-3.5" />
      <span>未开始</span>
    </span>
  );
};

interface CatalogOverviewProps {
  onSelectItem: (id: string) => void;
}

export const CatalogOverview: React.FC<CatalogOverviewProps> = ({ onSelectItem }) => {
  const [layerFilter, setLayerFilter] = useState<'all' | Exclude<LayerId, 'getting-started'>>('all');

  const [statusFilter, setStatusFilter] = useState<'all' | 'review'>('all');

  const counts = {
    total: CATALOG_ITEMS.length,
    ready: CATALOG_ITEMS.filter((i) => i.status === 'done' || i.status === 'documented').length,
    review: CATALOG_ITEMS.filter((i) => i.status === 'review').length,
    todo: CATALOG_ITEMS.filter((i) => i.status === 'todo' || i.status === 'in-progress').length,
  };

  const countByLayer = (l: Exclude<LayerId, 'getting-started'>) =>
    CATALOG_ITEMS.filter((i) => i.layer === l).length;

  const layers: Array<{ key: 'all' | Exclude<LayerId, 'getting-started'>; label: string }> = [
    { key: 'all', label: `全部 (${CATALOG_ITEMS.length})` },
    { key: 'atoms', label: `原子层 (${countByLayer('atoms')})` },
    { key: 'molecules', label: `分子层 (${countByLayer('molecules')})` },
    { key: 'organisms', label: `组织层 (${countByLayer('organisms')})` },
    { key: 'templates', label: `模板层 (${countByLayer('templates')})` },
    { key: 'pages', label: `页面层 (${countByLayer('pages')})` },
  ];

  const filtered = CATALOG_ITEMS.filter((item) => {
    if (layerFilter !== 'all' && item.layer !== layerFilter) return false;
    if (statusFilter === 'review' && item.status !== 'review') return false;
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.022em] text-[var(--foreground)]">
            组件库目录 Catalog
          </h1>
          <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--muted)]">
            Merach Design System 原子设计五层体系（Atoms → Molecules → Organisms → Templates → Pages）· 原则：灵活 · 降噪 · 统一
          </p>
        </div>
        <a
          href={getFigmaUrl('2-25570')}
          target="_blank"
          rel="noreferrer"
          className="hero-pill inline-flex h-[34px] items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-medium"
        >
          <span>Figma 源文件</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted)]" />
        </a>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: '组件/规范总数', value: counts.total, tone: 'text-[var(--foreground)]', clickable: false },
          { label: '待审核（新补充）', value: counts.review, tone: 'text-amber-600 dark:text-amber-400', clickable: true },
          { label: '已建档 / 已完成', value: counts.ready, tone: 'text-emerald-600 dark:text-emerald-400', clickable: false },
          { label: '待开始', value: counts.todo, tone: 'text-[var(--muted)]', clickable: false },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => {
              if (stat.clickable) {
                setStatusFilter((s) => (s === 'review' ? 'all' : 'review'));
              } else {
                setStatusFilter('all');
              }
            }}
            className={`hero-surface rounded-[14px] p-4 text-left transition-all ${
              stat.clickable ? 'cursor-pointer hover:ring-1 hover:ring-amber-500/40' : 'cursor-default'
            } ${stat.clickable && statusFilter === 'review' ? 'ring-2 ring-amber-500/60' : ''}`}
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--muted)]">
              <span>{stat.label}</span>
              {stat.clickable && (
                <span className="text-[10.5px] text-amber-600 dark:text-amber-400">
                  {statusFilter === 'review' ? '已筛选' : '点击筛选'}
                </span>
              )}
            </div>
            <div className={`mt-1 text-[24px] font-semibold tracking-tight tabular-nums ${stat.tone}`}>
              {stat.value}
            </div>
          </button>
        ))}
      </div>

      {/* Filter Segmented Bar */}
      <div className="flex flex-wrap gap-1.5 rounded-[14px] bg-[var(--default)] p-1.5">
        {layers.map((l) => {
          const active = layerFilter === l.key;
          return (
            <button
              key={l.key}
              type="button"
              onClick={() => setLayerFilter(l.key)}
              className={`cursor-pointer rounded-[10px] px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                active
                  ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
                  : 'text-[var(--muted)] hover:text-[var(--foreground)]'
              }`}
            >
              {l.label}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectItem(item.id)}
            className="hero-surface hero-pressable group flex cursor-pointer flex-col justify-between rounded-[14px] p-4 text-left"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div>
                <div className="text-[14px] font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                  {item.label}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[var(--muted)]">
                  {LAYER_LABELS[item.layer]}
                  {item.subGroup ? ` · ${item.subGroup}` : ''}
                </div>
              </div>
              <StatusBadge status={item.status} compact />
            </div>
            {item.description && (
              <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-relaxed text-[var(--muted)]">
                {item.description}
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

interface CatalogItemDetailProps {
  item: SidebarItem;
  onNavigate: (id: string) => void;
  accent: AccentKey;
  onSelectAccent: (key: AccentKey) => void;
  dark: boolean;
  onToggleDark: () => void;
}

export const CatalogItemDetail: React.FC<CatalogItemDetailProps> = ({
  item,
  onNavigate,
  accent,
  onSelectAccent,
  dark,
  onToggleDark,
}) => {
  const idx = CATALOG_ITEMS.findIndex((i) => i.id === item.id);
  const prevItem = idx > 0 ? CATALOG_ITEMS[idx - 1] : null;
  const nextItem = idx >= 0 && idx < CATALOG_ITEMS.length - 1 ? CATALOG_ITEMS[idx + 1] : null;

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb + Prev/Next */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[12.5px] text-[var(--muted)]">
          <button
            type="button"
            onClick={() => onNavigate('components')}
            className="cursor-pointer hover:text-[var(--foreground)]"
          >
            {LAYER_LABELS[item.layer]}
          </button>
          {item.subGroup && (
            <>
              <span>/</span>
              <span>{item.subGroup}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {(item.figmaNodeId || item.figmaUrl) && (
            <a
              href={getFigmaUrl(item.figmaNodeId, item.figmaUrl)}
              target="_blank"
              rel="noreferrer"
              className="hero-pill inline-flex h-[32px] items-center gap-1.5 rounded-full px-3 text-[12px] font-medium"
            >
              <span>Figma 设计稿</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted)]" />
            </a>
          )}
          <button
            type="button"
            disabled={!prevItem}
            onClick={() => prevItem && onNavigate(prevItem.id)}
            aria-label="上一项"
            className={`flex h-[32px] w-[32px] items-center justify-center rounded-full ${
              prevItem
                ? 'hero-pill cursor-pointer text-[var(--foreground)]'
                : 'bg-[var(--pill-bg)]/55 text-[var(--muted-subtle)] opacity-50'
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!nextItem}
            onClick={() => nextItem && onNavigate(nextItem.id)}
            aria-label="下一项"
            className={`flex h-[32px] w-[32px] items-center justify-center rounded-full ${
              nextItem
                ? 'hero-pill cursor-pointer text-[var(--foreground)]'
                : 'bg-[var(--pill-bg)]/55 text-[var(--muted-subtle)] opacity-50'
            }`}
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[30px] font-semibold tracking-[-0.022em] text-[var(--foreground)]">
            {item.label}
          </h1>
          <StatusBadge status={item.status} />
        </div>
        <p className="mt-2.5 text-[15.5px] leading-relaxed text-[var(--muted)]">
          {item.description ||
            `Merach Design System ${LAYER_LABELS[item.layer]}${item.subGroup ? ` · ${item.subGroup}` : ''} 规范组件，对应 Figma 节点 ${item.figmaNodeId || '-'}。`}
        </p>
      </div>

      {/* Interactive Live Section when available */}
      {item.interactiveDemo === 'logo' ? (
        <LogoSpecView />
      ) : item.interactiveDemo === 'colors' ? (
        <MerachColorsView />
      ) : item.interactiveDemo === 'typography' ? (
        <TypographySpecView />
      ) : item.interactiveDemo === 'radius' ? (
        <RadiusSpecView />
      ) : item.interactiveDemo === 'layout' ? (
        <LayoutSpecView />
      ) : item.interactiveDemo === 'effects' ? (
        <EffectsSpecView />
      ) : item.interactiveDemo === 'tokens' ? (
        <DesignTokensView
          accent={accent}
          onSelectAccent={onSelectAccent}
          dark={dark}
          onToggleDark={onToggleDark}
          hideHeader
        />
      ) : item.interactiveDemo && COMPONENT_DOC_KEYS.has(item.interactiveDemo) ? (
        <MerachComponentDocs docKey={item.interactiveDemo} />
      ) : item.interactiveDemo && Object.hasOwn(EXTENDED_DOCS, item.interactiveDemo) ? (
        React.createElement(EXTENDED_DOCS[item.interactiveDemo])
      ) : item.interactiveDemo ? (
        <ComponentShowcase focusSection={item.interactiveDemo} hideHeader />
      ) : (
        <section className="hero-surface rounded-[16px] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--separator)] pb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--foreground)]">规范画布与交付清单</h2>
              <p className="mt-0.5 text-[13px] text-[var(--muted)]">
                可直接同步 Figma 节点视觉与交互变体至此组件文档页
              </p>
            </div>
            {item.figmaNodeId && (
              <span className="rounded-md bg-[var(--background)] px-2.5 py-1 font-mono text-[12px] text-[var(--muted)]">
                node-id={item.figmaNodeId}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[12px] bg-[var(--background)] p-4">
              <div className="text-[11.5px] text-[var(--muted)]">所属层级</div>
              <div className="mt-1 text-[14px] font-semibold text-[var(--foreground)]">
                {LAYER_LABELS[item.layer]}
              </div>
            </div>
            <div className="rounded-[12px] bg-[var(--background)] p-4">
              <div className="text-[11.5px] text-[var(--muted)]">分类归属</div>
              <div className="mt-1 text-[14px] font-semibold text-[var(--foreground)]">
                {item.subGroup || '基础规范'}
              </div>
            </div>
            <div className="rounded-[12px] bg-[var(--background)] p-4">
              <div className="text-[11.5px] text-[var(--muted)]">当前状态</div>
              <div className="mt-1.5">
                <StatusBadge status={item.status} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-dashed border-[var(--border)] bg-[var(--background)]/60 p-5">
            <div className="text-[13.5px] text-[var(--muted)]">
              该组件已按 Merach Design System 目录归档，后续提供 Figma 细化节点即可一键生成交互代码演示。
            </div>
            {item.figmaNodeId && (
              <a
                href={getFigmaUrl(item.figmaNodeId)}
                target="_blank"
                rel="noreferrer"
                className="hero-pressable inline-flex items-center gap-1.5 rounded-full bg-[var(--foreground)] px-4 py-2 text-[12.5px] font-medium text-[var(--background)]"
              >
                <span>在 Figma 中查看</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </section>
      )}

      {/* Prev / Next Bottom Nav */}
      <div className="flex items-center justify-between gap-4 border-t border-[var(--separator)] pt-6">
        {prevItem ? (
          <button
            type="button"
            onClick={() => onNavigate(prevItem.id)}
            className="hero-surface hero-pressable group flex cursor-pointer items-center gap-3 rounded-[14px] px-4 py-3 text-left"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--foreground)]" />
            <div>
              <div className="text-[11px] text-[var(--muted)]">上一项</div>
              <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                {prevItem.label}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextItem && (
          <button
            type="button"
            onClick={() => onNavigate(nextItem.id)}
            className="hero-surface hero-pressable group flex cursor-pointer items-center gap-3 rounded-[14px] px-4 py-3 text-right"
          >
            <div>
              <div className="text-[11px] text-[var(--muted)]">下一项</div>
              <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                {nextItem.label}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]" />
          </button>
        )}
      </div>
    </div>
  );
};
