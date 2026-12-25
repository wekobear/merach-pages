# R26 / NovaRow RS3 商详评审稿

直接打开 `index.html` 即可离线评审。默认显示评审栏和 14 个模块的标注，点击「隐藏标注」可在当前位置切换。URL 加 `?view=clean` 可隐藏整个评审栏。价格沿用原稿快照，数量和购物袋仅在当前页面内存中有效。没有接入支付、订单或统计服务。访问原站评价、安装指南和 R7 商品链接需要网络。

## 尺寸和适配判断

- 展开尺寸和承重采用 [MR-R26 使用手册的 Specifications](https://device.report/manual/17152691)，即长 × 宽 × 高 1540 × 750 × 720 mm、承重上限 350 lb。[MERACH 美区 RS3 商品页](https://merachfit.com/products/novarow-rs3-magnetic-rowing-machine) 说明 RS3 与 MR-R26 为同款，展开高度列为 721 mm，和手册相差 1 mm。折叠尺寸取自该商品页，为 1540 × 750 × 315 mm。未做实物测量。
- `_src/dimensions.ts` 为主图第 7 张、收纳对比图、评价、规格表和计算器提供同一组数据。英寸保留一位小数，仅用于展示。房间判断按 1 ft = 304.8 mm 比较机身长宽，旋转后交换长宽，仅判断机身占地。训练时还需留出手臂活动空间。
- 美区商品页与旧快照的预装比例不一致，安装模块改为提示核对左右脚踏。原稿保留在本地，不随页面分发。

## 编辑与构建

组件直接取自 MERACH Design System 本地工作树，交付时为 `adadb73`，含第二批商详控件。默认使用 `~/orca/workspaces/merach组件库/batch-1-core-components`，也可令 `MERACH_DS` 指向对应版本的组件库根目录。需要组件库装好锁文件中的依赖。构建和检查命令在本目录执行。

```sh
node _src/build.mjs
node _src/check.cjs
```

- `_src/app.tsx` 管理导航、评审、主图、购买区和购物袋。单品显示使用 Price 和 Tag，未引入套餐、分期、优惠码或额外交易入口。
- `_src/experiences.tsx` 管理划桨、热点、房间、身体适配、阻力和屏幕。机型对比、评价、规格和 FAQ 在 `_src/content.tsx`。页面布局在 `_src/page.css`。
- `_src/build.mjs` 先运行 TypeScript 检查，再用组件库的 Vite 和 Tailwind 内联应用、字体和品牌标志。13 张原图与 3 段 WAV 保存在交付文件内的 `#rs3-media`。重建时沿用这些素材，并从规格生成两张 SVG 尺寸图。导入旧稿时剔除带有冲突标注的 115、145 号图片。重建缺失的 HTML 时可传入原稿路径，如 `node _src/build.mjs ./R26-Merach-原稿.html`。
- `_src/check.cjs` 使用本机 Chrome 在 390、1440、1920px 离线运行。验证控件尺寸、放大图与规格一致性、回车和失焦提交小数、旋转、弹层焦点与 390 × 568 短屏快速滚动等，默认禁用声音播放。可传入另一个 HTML 路径验收副本。
