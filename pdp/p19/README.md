# MERACH P19 PDP（预留目录）

本目录预留用于 **MERACH P19** 商品详情页原型与实现。

## 推荐落地结构

参考同模块 `../p16-pdp/`：

- 若采用 React + Vite + Merach Design System：
  - `vite.config.ts` 设置 `base: './'`，别名 `@` 指向 `../../design-system/src`（或通过 `package.json` 依赖 `wekobear/merach-design-system`）
  - `tsconfig.json` 配置 `"@/*": ["../../design-system/src/*"]`
  - CSS 入口引入 `../../../design-system/src/index.css` 与 `@source "../../../design-system/src/components/merach-ui"`
- 若采用静态单文件方案，参考 `../p16-pdp-html/` 组织 `index.html` 与 `assets/`。

## 协作建议

新开任务时建议基于主仓库 `main` 切出独立分支（如 `feat/pdp-p19`）与 Orca child worktree，完成评审并确认后再同步发布至 `gh-pages` 与 `portal/index.html`。
