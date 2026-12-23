# Home 首页模块

## 模块职责

负责 MERACH 官网首页各版本原型与响应式页面（桌面端 1920/1440 与移动端 390），涵盖首屏叙事、核心品类与器械热区、套装选购、品牌信任背书等首页模块迭代。

## 当前包含页面

| 子目录 | 说明 | 入口文件 |
| --- | --- | --- |
| `homepage/` | MERACH 官网响应式首页（Figma 还原，包含 V1、V2、V3、All-in-One 与移动端预览） | `homepage/index.html`、`homepage/v2.html`、`homepage/v3.html`、`homepage/mobile-preview.html` |

## 设计规范底座引用方式

- 视觉与组件规范统一对齐 [`wekobear/merach-design-system`](https://github.com/wekobear/merach-design-system)（本地参考目录：`../design-system/DESIGN_SYSTEM_SPEC.md` 与 `../design-system/src/index.css`）。
- 当前 `homepage/` 为静态 HTML/CSS/JS 原型，直接内联/复用 Merach Design System 的色彩、圆角、字号与断点 token；若后续迁移至 React + Vite，可按 `../pdp/p16-pdp/` 的方式通过 `@/` 指向 `../../design-system/src` 或安装 `merach-design-system` 包。

## 本地预览方式

```bash
cd home/homepage
python3 -m http.server 8761 --bind 127.0.0.1
```

访问：
- V1：`http://127.0.0.1:8761/index.html`
- V2：`http://127.0.0.1:8761/v2.html`
- V3：`http://127.0.0.1:8761/v3.html`
- 移动端预览：`http://127.0.0.1:8761/mobile-preview.html`

### V3 交互验收与 Figma 手动导入

- [官网首页](http://127.0.0.1:8761/v3.html)默认隐藏预览入口。打开后按一次 Tab 可看到「查看首页交互状态」，按回车进入。
- [交互状态页](http://127.0.0.1:8761/v3.html?view=states)从首页组件生成静态样例。点「隐藏导航」可移除页头操作，刷新后恢复。交互请回首页实测。
- 电脑可直接预览 [390 首页](http://127.0.0.1:8761/mobile-preview.html?v=3)和 [390 状态页](http://127.0.0.1:8761/mobile-preview.html?v=3&view=states)。导入时请打开上面的首页或状态页原链接，把浏览器视口设为目标宽度，等图片加载后，用惯用的网页转 Figma 工具捕获当前标签页的完整页面，避免把手机外框和预览工具栏一并带入。

套装名称、价格和五类商品沿用 V3。购物袋只在当前页面内记录数量，订阅仅校验并展示结果。现有评价素材为封面图，弹窗支持前后切换，有对应的真实视频时可在评价卡上设置 `data-video`。

> **线上发布映射**：`home/homepage/` 同步发布至 `gh-pages` 分支的 `homepage/`，保持既有在线链接（如 `homepage/v3.html`）向后兼容。
