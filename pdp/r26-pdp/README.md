# R26 / NovaRow RS3 商详评审稿

直接打开 `index.html` 即可离线评审。默认显示评审栏和 14 个模块的标注，点击「隐藏标注」可在当前位置切换。URL 加 `?view=clean` 可隐藏整个评审栏。价格和商品数据沿用原稿快照，数量和购物袋仅在当前页面内存中有效。没有接入支付、订单或统计服务。访问原站评价、安装指南和 R7 商品链接需要网络。

## 编辑与构建

组件直接取自 MERACH Design System 本地工作树，交付时为 `adadb73`，含第二批商详控件。默认使用 `~/orca/workspaces/merach组件库/batch-1-core-components`，也可令 `MERACH_DS` 指向对应版本的组件库根目录。需要组件库装好锁文件中的依赖。构建和检查命令在本目录执行。

```sh
node _src/build.mjs
node _src/check.cjs
```

- `_src/app.tsx` 管理导航、评审、主图、购买区和购物袋。单品显示使用 Price 和 Tag，未引入套餐、分期、优惠码或额外交易入口。
- `_src/experiences.tsx` 管理划桨、热点、房间、身体适配、阻力和屏幕。机型对比、评价、规格和 FAQ 在 `_src/content.tsx`。页面布局在 `_src/page.css`。
- `_src/build.mjs` 先运行 TypeScript 检查，再用组件库的 Vite 和 Tailwind 内联应用、字体和品牌标志。15 张原图与 3 段 WAV 保存在交付文件内的 `#rs3-media`。默认重新构建会沿用这些素材。重建缺失的 HTML 时可传入原稿路径，如 `node _src/build.mjs ./R26-Merach-原稿.html`。
- `_src/check.cjs` 使用本机 Chrome 在 390、1440、1920px 离线运行。验证控件尺寸、交互状态、计算边界和弹层等，默认禁用声音播放。可传入另一个 HTML 路径验收副本。
