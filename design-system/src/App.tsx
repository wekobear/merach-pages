import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Columns3,
  Copy,
  FileText,
  Globe,
  Grid2x2,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  Mail,
  Menu,
  Monitor,
  Palette,
  Rocket,
  Search,
  Shapes,
  Shield,
  Smartphone,
  Sparkles,
  SquareRoundCorner,
  Sun,
  Type,
  X,
} from 'lucide-react';
import { HeroWordmark } from './components/HeroLogo';
import { HeroShowcaseCard } from './components/HeroShowcaseCard';
import { DesignTokensView } from './components/DesignTokensView';
import { CatalogItemDetail, CatalogOverview, StatusBadge } from './components/CatalogItemView';
import { SearchModal } from './components/Modals';
import {
  CATALOG_ITEMS,
  INTRO_TOC,
  ITEM_BY_ID,
  LLM_PROMPT_MARKDOWN,
  MERACH_SIDEBAR,
  getFigmaUrl,
  type AccentKey,
  type Platform,
  type SidebarItem,
} from './data/navigation';

const GithubIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

function renderSidebarIcon(icon?: string) {
  const cls = 'h-[15px] w-[15px] shrink-0 text-[var(--muted)]';
  switch (icon) {
    case 'book':
      return <BookOpen className={cls} strokeWidth={1.7} />;
    case 'rocket':
      return <Rocket className={cls} strokeWidth={1.7} />;
    case 'grid':
      return <Grid2x2 className={cls} strokeWidth={1.7} />;
    case 'layout':
      return <LayoutTemplate className={cls} strokeWidth={1.7} />;
    case 'badge':
      return <Award className={cls} strokeWidth={1.7} />;
    case 'palette':
      return <Palette className={cls} strokeWidth={1.7} />;
    case 'type':
      return <Type className={cls} strokeWidth={1.7} />;
    case 'columns':
      return <Columns3 className={cls} strokeWidth={1.7} />;
    case 'corner':
      return <SquareRoundCorner className={cls} strokeWidth={1.7} />;
    case 'shapes':
      return <Shapes className={cls} strokeWidth={1.7} />;
    case 'sparkles':
      return <Sparkles className={cls} strokeWidth={1.7} />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.7} />;
    case 'image':
      return <ImageIcon className={cls} strokeWidth={1.7} />;
    case 'shield':
      return <Shield className={cls} strokeWidth={1.7} />;
    case 'template':
      return <LayoutTemplate className={cls} strokeWidth={1.7} />;
    case 'mail':
      return <Mail className={cls} strokeWidth={1.7} />;
    case 'file':
      return <FileText className={cls} strokeWidth={1.7} />;
    default:
      return null;
  }
}

function getInitialOpenSubGroups(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const group of MERACH_SIDEBAR) {
    if (group.subGroups) {
      for (const sg of group.subGroups) {
        map[sg.id] = Boolean(sg.defaultOpen);
      }
    }
  }
  return map;
}

export function App() {
  const [platform, setPlatform] = useState<Platform>('native');
  const [activeId, setActiveId] = useState<string>('intro');
  const [openSubGroups, setOpenSubGroups] = useState<Record<string, boolean>>(
    getInitialOpenSubGroups
  );
  const [lang, setLang] = useState<'CN' | 'EN'>('CN');
  const [darkMode, setDarkMode] = useState(false);
  const [accent, setAccent] = useState<AccentKey>('default');
  const [activeToc, setActiveToc] = useState<string>(INTRO_TOC[0].id);

  // Dropdowns & Modals
  const [promptCopied, setPromptCopied] = useState(false);
  const [promptMenuOpen, setPromptMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedAnchor, setCopiedAnchor] = useState<string | null>(null);
  const [installCopied, setInstallCopied] = useState(false);

  const promptRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Sync dark & accent attributes on html
  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) html.classList.add('dark');
    else html.classList.remove('dark');
    html.setAttribute('data-accent', accent);
  }, [darkMode, accent]);

  // Global Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setPromptMenuOpen(false);
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (promptRef.current && !promptRef.current.contains(target)) setPromptMenuOpen(false);
      if (langRef.current && !langRef.current.contains(target)) setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Scroll spy for intro TOC
  useEffect(() => {
    if (activeId !== 'intro') return;
    const onScroll = () => {
      const scrollY = window.scrollY + 130;
      let current = INTRO_TOC[0].id;
      for (const item of INTRO_TOC) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          current = item.id;
        }
      }
      setActiveToc(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeId]);

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(LLM_PROMPT_MARKDOWN).catch(() => {});
    setPromptCopied(true);
    setPromptMenuOpen(false);
    setTimeout(() => setPromptCopied(false), 1800);
  };

  const handleCopyAnchor = (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedAnchor(id);
    setTimeout(() => setCopiedAnchor(null), 1400);
  };

  const navigateTo = (itemId: string) => {
    setActiveId(itemId);
    // Auto-expand parent subgroup if item lives in a collapsed subgroup
    for (const group of MERACH_SIDEBAR) {
      if (group.subGroups) {
        for (const sg of group.subGroups) {
          if (sg.items.some((it) => it.id === itemId)) {
            setOpenSubGroups((prev) => (prev[sg.id] ? prev : { ...prev, [sg.id]: true }));
          }
        }
      }
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSubGroup = (subGroupId: string) => {
    setOpenSubGroups((prev) => ({ ...prev, [subGroupId]: !prev[subGroupId] }));
  };

  const activeItem: SidebarItem | undefined = ITEM_BY_ID[activeId];

  const renderNavItem = (item: SidebarItem, indented = false) => {
    const isActive = activeId === item.id;
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => navigateTo(item.id)}
          className={`group flex h-[30px] w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 text-[13px] transition-colors ${
            indented ? 'pl-4' : ''
          } ${
            isActive
              ? 'bg-[var(--default)] font-medium text-[var(--foreground)]'
              : 'font-normal text-[var(--foreground)]/85 hover:bg-[var(--default)]/60 hover:text-[var(--foreground)]'
          }`}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            {renderSidebarIcon(item.icon)}
            <span className="truncate">{item.label}</span>
          </span>

          {item.status && item.status !== 'documented' && (
            <span className="ml-2 shrink-0">
              <StatusBadge status={item.status} compact />
            </span>
          )}
        </button>
      </li>
    );
  };

  const SidebarContent = (
    <div className="flex h-full flex-col px-4 pb-8 pt-5">
      {/* Logo */}
      <a
        href="https://wekobear.github.io/merach-pages/"
        aria-label="返回 MERACH 统一入口"
        className="mb-5 flex w-fit items-center px-1.5"
      >
        <HeroWordmark size="sm" />
      </a>

      {/* Platform Switcher: 网页 | 移动端 */}
      <div className="mb-6 inline-flex w-fit items-center rounded-full bg-[var(--default)] p-[3px]">
        <button
          type="button"
          onClick={() => setPlatform('web')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition-all duration-150 ${
            platform === 'web'
              ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
              : 'text-[var(--muted)] hover:text-[var(--foreground)]'
          }`}
        >
          <Globe className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>{lang === 'CN' ? '网页' : 'Web'}</span>
        </button>
        <button
          type="button"
          onClick={() => setPlatform('native')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition-all duration-150 ${
            platform === 'native'
              ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--surface-shadow)]'
              : 'text-[var(--muted)] hover:text-[var(--foreground)]'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>{lang === 'CN' ? '移动端' : 'Native'}</span>
        </button>
      </div>

      {/* Scrollable Navigation Sections (Merach 5-Layer Atomic Hierarchy) */}
      <nav className="sidebar-scroll flex-1 space-y-5 overflow-y-auto pr-1" aria-label="文档导航">
        {MERACH_SIDEBAR.map((group) => (
          <div key={group.id}>
            <div className="mb-1.5 flex items-center justify-between px-2.5 text-[12px] font-medium text-[var(--muted-subtle)]">
              <span>{group.title}</span>
              {group.id !== 'getting-started' && (
                <span className="font-mono text-[10.5px] opacity-75">
                  {(group.items?.length || 0) +
                    (group.subGroups?.reduce((sum, sg) => sum + sg.items.length, 0) || 0)}
                </span>
              )}
            </div>

            {group.items && (
              <ul className="space-y-0.5">{group.items.map((item) => renderNavItem(item))}</ul>
            )}

            {group.subGroups && (
              <div className="space-y-1">
                {group.subGroups.map((sg) => {
                  const isOpen = Boolean(openSubGroups[sg.id]);
                  const hasActiveChild = sg.items.some((it) => it.id === activeId);
                  return (
                    <div key={sg.id}>
                      <button
                        type="button"
                        onClick={() => toggleSubGroup(sg.id)}
                        className={`flex h-[28px] w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors ${
                          hasActiveChild
                            ? 'text-[var(--foreground)]'
                            : 'text-[var(--muted)] hover:bg-[var(--default)]/50 hover:text-[var(--foreground)]'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <ChevronRight
                            className={`h-3.5 w-3.5 text-[var(--muted-subtle)] transition-transform duration-150 ${
                              isOpen ? 'rotate-90' : ''
                            }`}
                          />
                          <span>{sg.title}</span>
                        </span>
                        <span className="font-mono text-[10.5px] text-[var(--muted-subtle)]">
                          {sg.items.length}
                        </span>
                      </button>

                      {isOpen && (
                        <ul className="mt-0.5 ml-3 border-l border-[var(--separator)] pl-1.5 space-y-0.5">
                          {sg.items.map((item) => renderNavItem(item))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Top Floating Utility Header Bar */}
      <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between bg-[var(--background)]/85 px-4 backdrop-blur-md lg:pointer-events-none lg:fixed lg:inset-x-0 lg:bg-transparent lg:px-6 lg:backdrop-blur-none">
        {/* Mobile left trigger + logo */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="打开菜单"
            className="hero-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
          >
            <Menu className="h-4 w-4" />
          </button>
          <a href="https://wekobear.github.io/merach-pages/" aria-label="返回 MERACH 统一入口">
            <HeroWordmark size="sm" />
          </a>
        </div>

        {/* Desktop spacer */}
        <div className="hidden lg:block" />

        {/* Right Floating Pill Controls (Search | GitHub | CN v | Light/Dark) */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Search circle pill */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="搜索文档 (⌘K)"
            title="搜索文档 (⌘K)"
            className="hero-pill flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <Search className="h-[15px] w-[15px]" strokeWidth={1.8} />
          </button>

          {/* GitHub icon-only pill */}
          <a
            href={getFigmaUrl('14-2')}
            target="_blank"
            rel="noreferrer"
            aria-label="Merach Design System 仓库"
            title="Merach Design System"
            className="hero-pill hidden h-[34px] w-[34px] items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)] sm:inline-flex"
          >
            <GithubIcon className="h-[16px] w-[16px]" />
          </a>

          {/* Language Dropdown Pill */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              className="hero-pill inline-flex h-[34px] cursor-pointer items-center gap-1 rounded-full px-3 text-[12.5px] font-medium text-[var(--foreground)]"
            >
              <span>{lang}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--muted)]" />
            </button>
            {langMenuOpen && (
              <div className="hero-overlay absolute right-0 mt-2 w-28 rounded-[12px] p-1">
                {(['CN', 'EN'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setLangMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[12.5px] transition-colors ${
                      lang === code
                        ? 'bg-[var(--default)] font-medium text-[var(--foreground)]'
                        : 'text-[var(--muted)] hover:bg-[var(--default)]/60 hover:text-[var(--foreground)]'
                    }`}
                  >
                    <span>{code === 'CN' ? '简体中文' : 'English'}</span>
                    {lang === code && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Light / Dark Mode Toggle Pill */}
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            title={darkMode ? '切换亮色模式' : '切换暗色模式'}
            aria-label="切换明暗主题"
            className="hero-pill flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            {darkMode ? (
              <Sun className="h-[15px] w-[15px]" strokeWidth={1.8} />
            ) : (
              <Monitor className="h-[15px] w-[15px]" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="relative h-full w-[280px] bg-[var(--background)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="hero-pill absolute right-3 top-4 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main 3-Column Documentation Grid */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* Left Sticky Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 lg:block">
          {SidebarContent}
        </aside>

        {/* Center Article Area */}
        <main className="min-w-0 flex-1 px-5 pb-24 pt-8 sm:px-10 lg:px-14 lg:pt-[76px]">
          <article className="mx-auto max-w-[760px]">
            {activeId === 'intro' && (
              <>
                {/* Title Row with Copy Prompt Split Button + Prev/Next */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.022em] text-[var(--foreground)]">
                    {lang === 'CN' ? '介绍' : 'Introduction'}
                  </h1>

                  <div className="flex items-center gap-2">
                    {/* Split Pill: 复制提示词 | v */}
                    <div ref={promptRef} className="relative inline-flex items-center rounded-full bg-[var(--pill-bg)]">
                      <button
                        type="button"
                        onClick={handleCopyPrompt}
                        className="inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-l-full pl-3.5 pr-2.5 text-[12.5px] font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--pill-hover)]"
                      >
                        {promptCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5 text-[var(--muted)]" />
                        )}
                        <span>{promptCopied ? '已复制' : lang === 'CN' ? '复制提示词' : 'Copy Prompt'}</span>
                      </button>
                      <span className="h-3.5 w-[1px] bg-[var(--border)]" />
                      <button
                        type="button"
                        onClick={() => setPromptMenuOpen((v) => !v)}
                        aria-label="更多提示词操作"
                        className="inline-flex h-[32px] cursor-pointer items-center justify-center rounded-r-full pl-2 pr-2.5 text-[var(--muted)] transition-colors hover:bg-[var(--pill-hover)] hover:text-[var(--foreground)]"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>

                      {promptMenuOpen && (
                        <div className="hero-overlay absolute right-0 top-[38px] z-20 w-48 rounded-[12px] p-1">
                          <button
                            type="button"
                            onClick={handleCopyPrompt}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-2 text-[12.5px] text-[var(--foreground)] hover:bg-[var(--default)]"
                          >
                            <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />
                            <span>复制目录规范 Markdown</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPromptMenuOpen(false);
                              navigateTo('atom-colors');
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-2 text-[12.5px] text-[var(--foreground)] hover:bg-[var(--default)]"
                          >
                            <Palette className="h-3.5 w-3.5 text-[var(--muted)]" />
                            <span>查看 Design Tokens</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Prev / Next Circle Buttons */}
                    <button
                      type="button"
                      disabled
                      aria-label="上一页"
                      className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[var(--pill-bg)]/55 text-[var(--muted-subtle)] opacity-60"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('quick-start')}
                      aria-label="下一页：快速开始"
                      title="下一页：快速开始"
                      className="hero-pill flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full text-[var(--foreground)]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtitle Lead */}
                <p className="mt-3 text-[16px] leading-[1.6] text-[var(--muted)]">
                  {lang === 'CN'
                    ? 'Merach 麦瑞克全端 UI 设计系统与组件库，参考 HeroUI Native 视觉体系演进，用于构建克制、统一且流畅的品牌数字体验。'
                    : 'Merach cross-platform UI design system and component library, evolved from HeroUI Native aesthetics for minimal, consistent brand experiences.'}
                </p>

                {/* Body Intro Paragraph */}
                <p className="mt-7 text-[15px] leading-[1.75] text-[var(--foreground)]/90">
                  Merach Design System 参考{' '}
                  <a
                    href="https://heroui.com/cn/docs/native/getting-started"
                    target="_blank"
                    rel="noreferrer"
                    className="docs-link"
                  >
                    HeroUI Native
                  </a>{' '}
                  的柔和表面层级、微阴影质感与细腻微交互进行演进，并结合{' '}
                  <a
                    href={getFigmaUrl('1-3')}
                    target="_blank"
                    rel="noreferrer"
                    className="docs-link"
                  >
                    Merach 原子设计规范
                  </a>{' '}
                  构建了从原子到页面的五层组件体系。坚持「灵活 · 降噪 · 统一」三大核心原则，覆盖官网、商城、移动端 App 与营销活动，开箱即用，亦可按业务深度定制。
                </p>

                {/* Iconic Hero Showcase Card with iPhone Mockup */}
                <div className="mt-8">
                  <HeroShowcaseCard
                    platform={platform}
                    lang={lang}
                    onOpenComponents={() => navigateTo('components')}
                    onOpenFoundations={() => navigateTo('atom-colors')}
                  />
                </div>

                {/* Section 1 */}
                <section id="why-merach-ds" className="mt-12 scroll-mt-24">
                  <h2 className="group flex items-center gap-2 text-[18.75px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
                    <span>为什么构建 Merach Design System？</span>
                    <button
                      type="button"
                      onClick={() => handleCopyAnchor('why-merach-ds')}
                      aria-label="复制锚点链接"
                      className="cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      {copiedAnchor === 'why-merach-ds' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </h2>

                  <ul className="mt-4 space-y-3 text-[15px] leading-[1.72] text-[var(--foreground)]/88">
                    {[
                      ['灵活可组合', '基于原子 → 分子 → 组织 → 模板 → 页面五层架构，每个组件由清晰的原子部件拼装，按需替换与组合。'],
                      ['克制降噪美学', '参考 HeroUI Native 的低噪点画布、纯白浮层与三层微阴影，以自然光影层级替代冗余边框线。'],
                      ['品牌高度统一', '通过统一管理的 Design Tokens（颜色、字体、布局、圆角、效果），保证官网、商城与移动端体验一致。'],
                      ['细腻交互质感', '沿袭 HeroUI Native 的轻触微缩放（Scale Spring）与平滑过渡曲线，让表单、开关与弹窗反馈更具呼吸感。'],
                      ['设计与代码同源', `${CATALOG_ITEMS.length} 项目录资产与 Merach Figma 源文件节点 1:1 映射，建档进度、状态标记与设计走查透明可追踪。`],
                      ['面向业务沉淀', '不仅覆盖通用基础控件，更内置价格标签、Banner、产品卡片、品牌聚合、Teaser 与 EDM 等 Merach 业务模块。'],
                      ['AI 辅助开发友好', '语义化命名、标准化目录结构与可复制提示词，便于快速生成符合 Merach 规范的页面代码。'],
                    ].map(([title, desc]) => (
                      <li key={title} className="flex items-start gap-2.5">
                        <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--muted-subtle)]" />
                        <span>
                          <strong className="font-semibold text-[var(--foreground)]">{title}</strong>
                          ：{desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Section 2 */}
                <section id="evolving-system" className="mt-12 scroll-mt-24">
                  <h2 className="group flex items-center gap-2 text-[18.75px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
                    <span>面向演进的设计系统，而非零散拼贴</span>
                    <button
                      type="button"
                      onClick={() => handleCopyAnchor('evolving-system')}
                      aria-label="复制锚点链接"
                      className="cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      {copiedAnchor === 'evolving-system' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </h2>

                  <p className="mt-3.5 text-[15px] leading-[1.72] text-[var(--foreground)]/88">
                    零散复制粘贴的样式片段在多端业务高速迭代时，很快会演变为视觉割裂与维护负担。
                  </p>
                  <p className="mt-3 text-[15px] leading-[1.72] text-[var(--foreground)]/88">
                    Merach Design System 参考 HeroUI Native 的组件化演进思路，作为与品牌共同生长的底层资产：
                  </p>

                  <ul className="mt-3.5 space-y-2 text-[15px] leading-[1.7] text-[var(--foreground)]/88">
                    {[
                      '集中维护原子层 Design Tokens，一次更新即可同步覆盖全站与亮暗模式',
                      '清晰追踪每个组件的生命周期（已建档 / 进行中 / 已完成 / 待开始）',
                      '从基础分子控件平滑演进到复杂业务区块与完整落地页模板',
                      '持续吸收 HeroUI Native 等现代组件库的动效与无障碍细节，并适配 Merach 品牌场景',
                      '配套标准化目录与 AI 提示词，大幅缩短从 Figma 到线上代码的交付周期',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--muted-subtle)]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Section 3 */}
                <section id="atomic-architecture" className="mt-12 scroll-mt-24">
                  <h2 className="group flex items-center gap-2 text-[18.75px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
                    <span>原子设计五层体系</span>
                    <button
                      type="button"
                      onClick={() => handleCopyAnchor('atomic-architecture')}
                      aria-label="复制锚点链接"
                      className="cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      {copiedAnchor === 'atomic-architecture' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        title: '原子层 Atoms (10)',
                        desc: 'Logo、Colors、Typography、Layout、Radius、Icon、Effects 等全局样式规范',
                        badge: 'Atoms',
                        action: () => navigateTo('atom-logo'),
                      },
                      {
                        title: '分子层 Molecules (42)',
                        desc: '通用按钮、输入、选择、数据展示、局部导航与通知反馈 6 大基础控件',
                        badge: 'Molecules',
                        action: () => navigateTo('mol-button'),
                      },
                      {
                        title: '组织层 Organisms (22)',
                        desc: '通用复合组件与官网/商城业务区块（Banner、Product、Brand、Accessory）',
                        badge: 'Organisms',
                        action: () => navigateTo('org-banner-fixed'),
                      },
                      {
                        title: '模板与页面层 (5)',
                        desc: 'Teaser、EDM、Home page 复用模板与完整 Campaign / EDM 落地页',
                        badge: 'Templates & Pages',
                        action: () => navigateTo('tpl-homepage'),
                      },
                    ].map((eco) => (
                      <button
                        key={eco.title}
                        type="button"
                        onClick={eco.action}
                        className="hero-surface hero-pressable group flex cursor-pointer flex-col items-start rounded-[14px] p-4 text-left transition-all"
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-[14px] font-semibold text-[var(--foreground)]">
                            {eco.title}
                          </span>
                          <span className="rounded-full bg-[var(--default)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--muted)]">
                            {eco.badge}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
                          {eco.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Section 4 */}
                <section id="faq" className="mt-12 scroll-mt-24">
                  <h2 className="group flex items-center gap-2 text-[18.75px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
                    <span>常见问题</span>
                    <button
                      type="button"
                      onClick={() => handleCopyAnchor('faq')}
                      aria-label="复制锚点链接"
                      className="cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      {copiedAnchor === 'faq' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </h2>

                  <div className="mt-4 space-y-5 text-[15px] leading-[1.7]">
                    {[
                      [
                        'Merach Design System 与 HeroUI Native 是什么关系？',
                        '我们在视觉语言（柔和画布、纯白浮层、三层微阴影、胶囊交互与轻触回弹动效）上参考了 HeroUI Native 的现代设计水准，并结合 Merach 品牌原则与官网/商城/移动端业务诉求，重新组织为五层原子组件库并持续演进。',
                      ],
                      [
                        '组件目录如何与 Figma 源文件保持同步？',
                        '左侧 78 项规范与组件均直接对应 Merach-Design-System Figma 文件中的页面节点，点击任意组件页右上角的「Figma 设计稿」按钮即可直达对应画布。',
                      ],
                      [
                        '目前哪些规范与组件已就绪？',
                        '原子层核心规范（Colors、Typography、Layout、Radius、Icon、Effects、Material）、Button/Link、Price Label、官网业务区块及模板/页面层共 24 项已建档或完成，其余组件正按优先级迭代。',
                      ],
                      [
                        '如何演进与定制新组件？',
                        '以原子层变量为基准，优先复用分子层基础控件进行插槽式组合；需要新增变体或业务区块时，遵循「灵活 · 降噪 · 统一」原则同步更新 Figma 与代码演示。',
                      ],
                      [
                        '是否支持亮/暗模式与多端响应？',
                        '支持。所有色彩与表面层级由 CSS 语义变量驱动，内置亮暗双色切换，并遵循 PC / Pad / MO 多端响应式布局规范。',
                      ],
                    ].map(([q, a]) => (
                      <div key={q}>
                        <div className="font-semibold text-[var(--foreground)]">{q}</div>
                        <div className="mt-0.5 text-[var(--foreground)]/82">{a}</div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Section 5 */}
                <section id="resources" className="mt-12 scroll-mt-24">
                  <h2 className="group flex items-center gap-2 text-[18.75px] font-semibold tracking-[-0.015em] text-[var(--foreground)]">
                    <span>设计协作与资源</span>
                    <button
                      type="button"
                      onClick={() => handleCopyAnchor('resources')}
                      aria-label="复制锚点链接"
                      className="cursor-pointer opacity-0 transition-opacity group-hover:opacity-100 text-[var(--muted)] hover:text-[var(--foreground)]"
                    >
                      {copiedAnchor === 'resources' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </h2>

                  <p className="mt-3 text-[15px] text-[var(--foreground)]/88">
                    访问 Merach Design System Figma 源文件、更新日志与设计参考资料：
                  </p>
                  <ul className="mt-3 space-y-2 text-[15px]">
                    {[
                      { label: 'Merach Design System Figma 封面', nodeId: '14-2' },
                      { label: 'Catalog 组件总览目录', nodeId: '2-25570' },
                      { label: 'Changelog 更新日志', nodeId: '2-25761' },
                      { label: 'Resources 设计素材资源', nodeId: '7-1223' },
                      { label: 'Reference 竞品与规范参考', nodeId: '7-1380' },
                    ].map((res) => (
                      <li key={res.label} className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--muted-subtle)]" />
                        <a
                          href={getFigmaUrl(res.nodeId)}
                          target="_blank"
                          rel="noreferrer"
                          className="docs-link"
                        >
                          {res.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-[13.5px] text-[var(--muted)]">
                    Merach Design System · 参考 HeroUI Native 视觉演进 · 灵活 · 降噪 · 统一
                  </p>
                </section>

                {/* Bottom Next Page Card */}
                <div className="mt-12 flex justify-end border-t border-[var(--separator)] pt-6">
                  <button
                    type="button"
                    onClick={() => navigateTo('quick-start')}
                    className="hero-surface hero-pressable group flex cursor-pointer items-center gap-3 rounded-[14px] px-5 py-3.5 text-right"
                  >
                    <div>
                      <div className="text-[11.5px] text-[var(--muted)]">下一页</div>
                      <div className="text-[14.5px] font-semibold text-[var(--foreground)]">
                        快速开始
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]" />
                  </button>
                </div>
              </>
            )}

            {activeId === 'quick-start' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between gap-4">
                  <h1 className="text-[30px] font-semibold tracking-[-0.022em] text-[var(--foreground)]">
                    快速开始
                  </h1>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigateTo('intro')}
                      className="hero-pill flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('components')}
                      className="hero-pill flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-[16px] leading-relaxed text-[var(--muted)]">
                  Merach Design System 采用原子设计五层体系（原子 → 分子 → 组织 → 模板 → 页面），支持在 Web 与移动端快速复用统一视觉语言。
                </p>

                <div className="hero-surface overflow-hidden rounded-[16px]">
                  <div className="flex items-center justify-between border-b border-[var(--separator)] px-4 py-2.5">
                    <span className="font-mono text-[12px] text-[var(--muted)]">Terminal</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText('npm install @merach/ui tailwindcss').catch(() => {});
                        setInstallCopied(true);
                        setTimeout(() => setInstallCopied(false), 1600);
                      }}
                      className="hero-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium"
                    >
                      {installCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{installCopied ? '已复制' : '复制'}</span>
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[var(--foreground)]">
                    <code>npm install @merach/ui tailwindcss</code>
                  </pre>
                </div>

                <div className="hero-surface rounded-[16px] p-6">
                  <h2 className="text-[16px] font-semibold text-[var(--foreground)]">浏览组件体系</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">
                    从左侧导航或下方入口进入 <strong className="text-[var(--foreground)]">组件总览</strong>，即可按五层原子架构查看全部 78 个规范与组件的当前进度及 Figma 源文件。
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigateTo('components')}
                      className="hero-pressable cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
                    >
                      打开组件总览 Catalog →
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('atom-colors')}
                      className="hero-pressable cursor-pointer rounded-full bg-[var(--default)] px-4 py-2 text-[13px] font-medium text-[var(--foreground)]"
                    >
                      查看原子层 Colors
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeId === 'components' && (
              <CatalogOverview onSelectItem={(id) => navigateTo(id)} />
            )}

            {activeId === 'design-principles' && (
              <div className="space-y-8">
                <div>
                  <h1 className="text-[30px] font-semibold tracking-[-0.022em] text-[var(--foreground)]">
                    设计原则
                  </h1>
                  <p className="mt-2 text-[16px] leading-relaxed text-[var(--muted)]">
                    Merach Design System 核心设计价值观：灵活 · 降噪 · 统一。
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      title: '灵活 Flexible',
                      desc: '通过原子化组合与插槽机制，适配官网、商城、移动端及营销活动等多端业务场景。',
                    },
                    {
                      title: '降噪 Minimal',
                      desc: '以克制的明度层次与极柔微阴影替代冗余装饰线，让用户注意力聚焦于核心信息与商品体验。',
                    },
                    {
                      title: '统一 Consistent',
                      desc: '基于统一的 Design Tokens、五层目录结构与 Figma 规范，确保跨团队设计与研发高度一致。',
                    },
                  ].map((p) => (
                    <div key={p.title} className="hero-surface rounded-[16px] p-5">
                      <div className="text-[15px] font-semibold text-[var(--foreground)]">
                        {p.title}
                      </div>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
                        {p.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <DesignTokensView
                  accent={accent}
                  onSelectAccent={setAccent}
                  dark={darkMode}
                  onToggleDark={() => setDarkMode((d) => !d)}
                  hideHeader
                />
              </div>
            )}

            {activeItem && activeItem.layer !== 'getting-started' && (
              <CatalogItemDetail
                item={activeItem}
                onNavigate={navigateTo}
                accent={accent}
                onSelectAccent={setAccent}
                dark={darkMode}
                onToggleDark={() => setDarkMode((d) => !d)}
              />
            )}
          </article>
        </main>

        {/* Right Sticky TOC & Promo Column */}
        <aside className="sticky top-0 hidden h-screen w-[244px] shrink-0 px-4 pt-[76px] xl:block">
          {activeId === 'intro' ? (
            <div>
              <div className="mb-3 text-[12.5px] font-medium text-[var(--muted)]">本页目录</div>
              <ul className="space-y-2.5 text-[12.5px] leading-[1.45]">
                {INTRO_TOC.map((item) => {
                  const isActive = activeToc === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={() => setActiveToc(item.id)}
                        className={`block transition-colors ${
                          isActive
                            ? 'font-medium text-[var(--foreground)]'
                            : 'text-[var(--muted-subtle)] hover:text-[var(--foreground)]'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div>
              <div className="mb-3 text-[12.5px] font-medium text-[var(--muted)]">原子设计层级</div>
              <ul className="space-y-2 text-[12.5px]">
                {[
                  { label: '0. 组件总览 Catalog', id: 'components' },
                  { label: '1. 原子层 Atoms (10)', id: 'atom-logo' },
                  { label: '2. 分子层 Molecules (42)', id: 'mol-button' },
                  { label: '3. 组织层 Organisms (22)', id: 'org-banner-fixed' },
                  { label: '4. 模板层 Templates (3)', id: 'tpl-teaser' },
                  { label: '5. 页面层 Pages (2)', id: 'page-campaign' },
                ].map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => navigateTo(link.id)}
                      className="cursor-pointer text-[var(--muted-subtle)] transition-colors hover:text-[var(--foreground)]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Promo Card */}
          <div
            className="mt-7 rounded-[18px] p-5 transition-colors"
            style={{ backgroundColor: 'var(--promo-bg)' }}
          >
            <div className="text-[14px] font-semibold leading-[1.45] text-[var(--foreground)]">
              使用 Merach
              <br />
              Design System
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
              灵活 · 降噪 · 统一（{CATALOG_ITEMS.length} 项规范）
            </p>
            <button
              type="button"
              onClick={() => navigateTo('components')}
              className="hero-surface hero-pressable mt-4 inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--foreground)]"
            >
              <span>浏览全部目录</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </aside>
      </div>

      {/* Modals */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(id) => navigateTo(id)}
      />
    </div>
  );
}

export default App;
