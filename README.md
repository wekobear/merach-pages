# MERACH Web Pages Monorepo

MERACH 独立站页面主仓库（一站点一主项目，内部按业务模块分目录），统一管理官网首页、商详页（PDP）、产品集合页、活动专题页，以及公共设计规范、品牌体验与统一预览入口。

- **主项目仓库**：`wekobear/merach-pages`
- **公共设计规范与组件底座**：[`wekobear/merach-design-system`](https://github.com/wekobear/merach-design-system)（在线文档：[wekobear.github.io/merach-design-system](https://wekobear.github.io/merach-design-system/)，本仓库根目录 `design-system/` 为同步镜像与本地 `@/` 引用入口）
- **在线统一预览入口**：[https://wekobear.github.io/merach-pages/](https://wekobear.github.io/merach-pages/)

## 目录结构

```text
merach-pages/
├── home/                         # 首页模块
│   ├── README.md
│   └── homepage/                 # 官网响应式首页（V1 / V2 / V3 / 移动端预览）
├── pdp/                          # 商详页模块
│   ├── README.md
│   ├── p16-pdp/                  # P16 PDP（React + Vite，直接引用 ../../design-system/src）
│   ├── p16-pdp-html/             # P16 PDP 静态单文件 HTML 稿（Tonal 2 参考风格）
│   └── p19/                      # P19 PDP 预留目录与规划说明
├── collection/                   # 产品集合页模块
│   ├── README.md
│   ├── rowing-machines/          # 划船机集合页（React + Vite，含方案 1 / 方案 2 / 经典页）
│   └── rowing-collection-v3/     # 划船机集合页 V3（决策引导版静态单文件，源码在 _src/）
├── campaigns/                    # 活动专题页模块
│   ├── README.md
│   ├── new-year-challenge-2027/      # 2027 新年 21 天打卡挑战页
│   ├── new-year-routine-quest-2027/  # 2027 新年运动习惯挑战（方案一 / 方案二 + 排行榜）
│   └── campaign-dashboard/           # 2027 年度营销活动策划看板（演示版）
├── design-system/                # 公共底座：Merach Design System 本地副本（上游 wekobear/merach-design-system）
├── brand-experience/             # 公共品牌：Scroll-driven 3D MERACH 品牌体验页
└── portal/                       # 公共入口：GitHub Pages 根目录 index.html（统一预览中心）
```

## 源码路径与 GitHub Pages 发布映射（向后兼容）

本仓库通过 `gh-pages` 分支发布至 `https://wekobear.github.io/merach-pages/`。为了保证已分享的线上链接与跨页面静态资源引用不失效，目录归口后仍保持以下发布路径映射：

| 模块 | `main` 源码路径 | `gh-pages` 发布路径 | 在线预览 URL |
| --- | --- | --- | --- |
| 统一入口 | `portal/index.html` | `index.html` | `https://wekobear.github.io/merach-pages/` |
| 公共底座 | `design-system/`（上游 `wekobear/merach-design-system`） | `design-system/` | `https://wekobear.github.io/merach-pages/design-system/` |
| 品牌体验 | `brand-experience/` | `brand-experience/` | `https://wekobear.github.io/merach-pages/brand-experience/` |
| 首页 | `home/homepage/` | `homepage/` | `https://wekobear.github.io/merach-pages/homepage/`（V3：`homepage/v3.html`） |
| 商详页 | `pdp/p16-pdp/`（构建产物 `dist/`） | `p16-pdp/` | `https://wekobear.github.io/merach-pages/p16-pdp/` |
| 商详页 | `pdp/p16-pdp-html/` | `p16-pdp-html/` | `https://wekobear.github.io/merach-pages/p16-pdp-html/` |
| 集合页 | `collection/rowing-machines/`（`npm run build:pages` 产物 `dist/`） | `collections/rowing-machines/` | `https://wekobear.github.io/merach-pages/collections/rowing-machines/?highlights=icons` |
| 集合页 | `collection/rowing-collection-v3/`（`index.html`） | `rowing-collection-v3/` | `https://wekobear.github.io/merach-pages/rowing-collection-v3/` |
| 活动页 | `campaigns/new-year-challenge-2027/` | `new-year-challenge-2027/` | `https://wekobear.github.io/merach-pages/new-year-challenge-2027/` |
| 活动页 | `campaigns/new-year-routine-quest-2027/` | `new-year-routine-quest-2027/` | `https://wekobear.github.io/merach-pages/new-year-routine-quest-2027/` |
| 活动页 | `campaigns/campaign-dashboard/` | `campaign-dashboard/` | `https://wekobear.github.io/merach-pages/campaign-dashboard/` |

## 快速本地预览

- **首页（静态）**：在 `home/homepage/` 运行 `python3 -m http.server 8761 --bind 127.0.0.1`
- **P16 PDP（React + Vite）**：
  ```bash
  cd pdp/p16-pdp
  npm ci
  npm run dev   # http://localhost:5188/
  ```
- **划船机集合页（React + Vite）**：
  ```bash
  cd collection/rowing-machines
  npm ci
  npm run dev
  ```
- **划船机集合页 V3（静态单文件构建）**：
  ```bash
  cd collection/rowing-collection-v3
  python3 _src/build.py
  python3 -m http.server 8765 --bind 127.0.0.1
  ```
- **2027 新年运动习惯挑战**：
  ```bash
  cd campaigns/new-year-routine-quest-2027
  node serve-three-clips.mjs --port 45127
  ```

各模块详细说明请查看对应目录下的 `README.md`：[`home/README.md`](home/README.md)、[`pdp/README.md`](pdp/README.md)、[`collection/README.md`](collection/README.md)、[`campaigns/README.md`](campaigns/README.md)。

## 协作与并行开发约定

- 单一主仓库按模块拆分支并行开发，推荐分支命名：`feat/home-<topic>`、`feat/pdp-<sku>`、`feat/collection-<category>`、`feat/campaign-<name>`。
- 在 Orca 中以本主项目（`merach-pages`）为底座，按模块创建独立的 child worktree，各模块互不干扰；涉及公共设计规范或组件改动优先同步回 [`wekobear/merach-design-system`](https://github.com/wekobear/merach-design-system)。
