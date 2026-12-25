# PDP 商详页模块

## 模块职责

负责 MERACH 重点机型商品详情页（PDP）的交互原型、多视觉方案对比、规格矩阵、组合优惠计算、3D/多媒体展示及上线前验收验证。

## 当前包含页面

| 子目录 | 说明 | 技术栈 / 状态 |
| --- | --- | --- |
| `p16-pdp/` | MERACH P16 Angled Smith Machine 商详页（方案 1 为页内配件列表，方案 2 为弹窗自选套餐） | React 19 + TypeScript + Tailwind CSS v4 + Vite（含自动化不变量测试） |
| `p16-pdp-html/` | MERACH P16 商详页静态单文件 HTML 策划稿（Tonal 2 参考风格，支持评审标注切换） | 静态 HTML + CSS + JS |
| `p19/` | MERACH P19 商详页预留目录 | 规划中（见 [`p19/README.md`](p19/README.md)） |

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
npm run dev -- --host 127.0.0.1  # http://127.0.0.1:5188/
```

[方案 1 · 页内选配](http://127.0.0.1:5188/?plan=1) 依据 [桌面稿](https://www.figma.com/design/6csT1OpXRMYAZvlRFreE4x/?node-id=5854-912) 和 [390px 移动稿](https://www.figma.com/design/6csT1OpXRMYAZvlRFreE4x/?node-id=6125-6302) 实现。桌面端在页头切换方案，手机端从左上角菜单切换。根路径默认显示方案 2。

[方案 2 · 自选套餐](http://127.0.0.1:5188/?plan=2#packages) 默认包含主机和两件赠品。在两张型号卡下方点击带蓝色流光的 Build your own package，可在 Build your home gym 弹窗中自由搭配 7 种配件。点击配件标题或缩略图可在上层查看详情，手机端从底部展开。

详情里可选择杠铃片的颜色和重量、地垫套装或 W60 Plus 的颜色。切换规格会更新图片和单价，勾选 Include in package 后才计入套餐。已勾选的配件切换规格时保留数量，并同步更新套餐小计。关闭详情保留当前搭配，关闭整个套餐弹窗则放弃本次更改。点击 Add to cart 将整套加入本地模拟购物车。

[活动状态预览](http://127.0.0.1:5188/?plan=1&offer=event#offer) 显示设计稿中的示例倒计时。WDAERO 仅演示复制，订单金额按原型 SKU 和数量计算，未扣券。加购和立即购买只在本地演示。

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
