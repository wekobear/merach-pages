# MERACH Web Pages Monorepo

统一整合 MERACH 官网、组件库、3D 品牌体验页与 P16 商品详情页（PDP）设计方案。

## 目录结构

| 目录 | 说明 | 原仓库 / 来源 |
| --- | --- | --- |
| `design-system/` | Merach Design System — 原子设计五层体系与 React 组件库（`@/` 规范入口） | `wekobear/merach-design-system` |
| `homepage/` | MERACH 官网响应式首页（PC 1920/1440 + Mobile 390，Figma 还原） | `wekobear/merach-homepage` |
| `brand-experience/` | Scroll-driven 3D MERACH 品牌体验页原型 | `wekobear/merach-brand-experience` |
| `p16-pdp/` | MERACH P16 Angled Smith Machine PDP（基于 `design-system/` 组件库，右上角支持「方案 1 极简层级」/「方案 2 Mammotion 风格」切换） | 本次新建 |
| `p16-pdp-html/` | MERACH P16 PDP 静态单文件 HTML 稿（Tonal 2 参考风格） | 本次新建 |
| `rowing-machines/` | [划船机集合页](https://wekobear.github.io/merach-pages/collections/rowing-machines/?highlights=icons)，含两套设计与经典页 | Merach Design System |
| `rowing-collection-v3/` | [划船机集合页 v3（决策引导版）](https://wekobear.github.io/merach-pages/rowing-collection-v3/) — 面向 3–4 款产品的小目录，静态单文件 HTML：定位 + 需求标签 + 问卷 + 差异对比；源文件在 `_src/` | 本次新建 |

## 划船机集合页

在 `rowing-machines/` 运行 `npm ci` 和 `npm run dev` 可启动本地预览。`npm run build:pages` 输出到 `dist/`，对应发布分支的 `collections/rowing-machines/`，含 `scheme-1/` 和 `classic/` 的独立入口。

v3 是独立的静态单文件页，不走上面的构建：改 `rowing-collection-v3/_src/parts/` 后在其目录运行 `python3 _src/build.py` 重新生成 `index.html`，再同步到发布分支的 `rowing-collection-v3/`。详见该目录下的 `README.md`。

## 本地运行 P16 PDP（React + Merach Design System）

```bash
cd p16-pdp
npm install
npm run dev
```

浏览器访问 `http://localhost:5188/`，可通过导航栏右上角 **`方案 1` / `方案 2`** 实时切换两套视觉方案。
