# PDP 商详页模块

## 模块职责

负责 MERACH 重点机型商品详情页（PDP）的交互原型、多视觉方案对比、规格矩阵、组合优惠计算、3D/多媒体展示及上线前验收验证。

## 当前包含页面

| 子目录 | 说明 | 技术栈 / 状态 |
| --- | --- | --- |
| `p16-pdp/` | MERACH P16 Angled Smith Machine 商详页（支持右上角「方案 1 极简层级」与「方案 2 Mammotion 风格」实时切换） | React 19 + TypeScript + Tailwind CSS v4 + Vite（含自动化不变量测试） |
| `p16-pdp-html/` | MERACH P16 商详页静态单文件 HTML 策划稿（Tonal 2 参考风格，支持评审标注切换） | 静态 HTML + CSS + JS |
| `p19/` | MERACH P19 商详页预留目录 | 规划中（见 [`p19/README.md`](p19/README.md)） |
| [`r26-pdp/`](r26-pdp/) | NovaRow RS3（MR-R26）商详页，含评审标注、六项互动和本地模拟购物袋 | 可离线打开的单文件 HTML，React 源码与检查在 `_src/` |

## 设计规范底座引用方式

- 公共设计规范与组件底座为 [`wekobear/merach-design-system`](https://github.com/wekobear/merach-design-system)（本地同步目录：`../design-system/`）。
- React 商详页（如 `p16-pdp/`）通过路径别名直接复用仓库根 `design-system/`：
  - `vite.config.ts`：`@` -> `../../design-system/src`（同时在 `server.fs.allow` 放行仓库根目录 `../..`）
  - `tsconfig.json`：`@/*` -> `../../design-system/src/*`
  - `src/pdp.css`：`@import "../../../design-system/src/index.css";` 与 `@source "../../../design-system/src/components/merach-ui";`
- 静态 HTML 商详页（如 `p16-pdp-html/`）对照 `../design-system/DESIGN_SYSTEM_SPEC.md` 对齐 Token 与 WCAG AA 对比度规范。

## 本地预览与验证方式

### P16 PDP（React + Vite）

```bash
cd pdp/p16-pdp
npm ci
npm run dev       # http://localhost:5188/
```

构建与不变量测试：

```bash
cd pdp/p16-pdp
npm run build && node --test tests/*.mjs
```

### P16 PDP（静态 HTML）

```bash
cd pdp/p16-pdp-html
python3 -m http.server 8762 --bind 127.0.0.1
```

> **线上发布映射**：`pdp/p16-pdp/dist/` 发布至 `gh-pages` 分支的 `p16-pdp/`（使用 `base: './'`）；`pdp/p16-pdp-html/` 发布至 `gh-pages` 分支的 `p16-pdp-html/`。
