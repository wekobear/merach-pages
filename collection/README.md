# Collection 产品集合页模块

## 模块职责

负责 MERACH 各产品线集合页（品类浏览、阻力/卖点筛选、需求定位、快速导购问卷、差异对比表与加购交互）的原型设计与迭代。

## 当前包含页面

| 子目录 | 说明 | 技术栈 / 入口 |
| --- | --- | --- |
| `rowing-machines/` | 划船机集合页（12 款划船机筛选、图标卖点、收藏对比，支持两套设计方案与经典页） | React 19 + TypeScript + Tailwind CSS v4 + Vite |
| `rowing-collection-v3/` | 划船机集合页 V3（决策引导版，面向 3–4 款产品小目录：定位 + 需求标签 + 20 秒问卷 + 差异对比） | Python 拼接单文件静态 HTML（源码在 `_src/parts/`，构建产物 `index.html`） |

## 设计规范底座引用方式

- 统一遵循 [`wekobear/merach-design-system`](https://github.com/wekobear/merach-design-system)（本地规范文档 `../design-system/DESIGN_SYSTEM_SPEC.md` 与 `../design-system/llms.txt`）。
- `rowing-machines/` 当前在 `src/components/merach-ui/` 内置了与设计系统对齐的组件子集（`@/*` 指向 `./src/*`）；后续新增品类集合页建议优先复用 `wekobear/merach-design-system` 或根 `../../design-system/src`。
- `rowing-collection-v3/` 在 `_src/parts/00-head.html` 中维护与设计系统对齐的 CSS 变量，并复用线上划船机素材地址（`https://wekobear.github.io/merach-pages/collections/rowing-machines/assets/...`）。

## 本地预览与构建方式

### 划船机集合页（React + Vite）

```bash
cd collection/rowing-machines
npm ci
npm run dev           # 本地开发预览
npm run build:pages   # 生成 GitHub Pages 产物（含 scheme-1/ 与 classic/ 入口）
```

### 划船机集合页 V3（静态单文件）

```bash
cd collection/rowing-collection-v3
python3 _src/build.py                         # 由 _src/parts/ 重新生成 index.html
python3 -m http.server 8765 --bind 127.0.0.1  # 访问 http://127.0.0.1:8765/index.html
```

> **线上发布映射（向后兼容）**：
> - `collection/rowing-machines/dist/` 发布至 `gh-pages` 的 `collections/rowing-machines/`（`scripts/build-pages.mjs` 保持 `base: '/merach-pages/collections/rowing-machines/'`，同时保障 `rowing-collection-v3` 引用的线上素材 URL 持续有效）。
> - `collection/rowing-collection-v3/index.html` 发布至 `gh-pages` 的 `rowing-collection-v3/index.html`。
