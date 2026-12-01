# Merach Design System 设计与研发规范

> **版本**：v1.0（对齐 Merach 官网首页 `DESIGN_SPEC_V1` 与品牌 VI 终版）
> **适用范围**：Merach 麦瑞克官网、商城、运营活动页、Web 应用及 AI 辅助前端研发
> **代码入口**：`@/components/merach-ui`（63 个公开 React + TypeScript 组件，零 `todo` 基础组件）
> **AI 速查与注册表**：[llms.txt](./llms.txt) · [manifest.json](./src/components/merach-ui/manifest.json)

---

## 1. 设计理念与原子架构

### 1.1 核心原则：灵活 · 降噪 · 统一

| 原则 | 设计要求 | 工程落地 |
| --- | --- | --- |
| **灵活（Flexible）** | 通过原子组合与插槽机制适配官网、商城、运动课程与营销活动，避免为单一业务硬编码特例组件。 | 统一 `className` / `style` 透传、受控与非受控双模式（`useControllableState`）、清晰插槽（`icon` / `extra` / `footer` / `action`）。 |
| **降噪（Minimal）** | 摒弃花哨大圆角与高饱和大色块，以黑白灰中性空间衬托运动硬件质感与核心转化动作。 | 浅色以 `#FFFFFF` / `#F9F8F5` / `#F6F6F6` 构筑克制底色，星河蓝 `#14C3FF` 严格控制在 **≤ 6%** 面积。 |
| **统一（Consistent）** | Design Tokens、Figma 源文件与 React 组件 1:1 映射，确保跨团队与 AI 生成代码高度一致。 | 全站强制共享 `src/index.css` CSS 变量、`MERACH` 常量、[llms.txt](./llms.txt) 与 [manifest.json](./src/components/merach-ui/manifest.json)。 |

### 1.2 五层原子设计体系（共 79 项规范）

```text
Atoms (10)       → Logo、Colors、Typography、Layout、Radius、Icon、Effects、Material、Image、Watermark
Molecules (42)   → 通用按钮(3)、输入类(6)、选择类(12)、数据展示(6)、局部导航(5)、通知反馈(10)
Organisms (22)   → 通用复合组件(16)、业务区块(6)
Templates (3)    → Teaser 预热活动模版、EDM 电子邮件行销、Home page 首页物料
Pages (2)        → Campaign 落地页、EDM 邮件完整稿
```

---

## 2. 品牌标识规范（Logo）

- **官方资源路径**：`public/assets/logo/`（全部本地化 SVG，禁止引用临时外链）。
- **标识体系**：英文标准字（MERACH）、中文标准字（麦瑞克）、M 图形标、中英文标准组合、App 多形态图标、国家体育总局训练局联名标与 M 辅助图形。
- **组合比例与安全区**：
  - 图形标与文字组合遵循官方高度比例 **`1.25x`**（横向主组合）与 **`1.1x`**（紧凑/联名组合）。
  - 四周保留不小于字母 `M` 高度 50% 的净空安全区，禁止拉伸、倾斜、加描边或置于低对比度杂乱背景上。
  - 深色背景（`#000000` / `#040507` / `#111111`）必须使用纯白反白版 Logo；浅色背景使用纯黑标准版。

---

## 3. 色彩体系与无障碍标准（Colors & WCAG 2.1）

### 3.1 品牌色彩比例纪律

- **中性无彩色（≥ 90%）**：纯白 `#FFFFFF`、暖白 `#F9F8F5`、中性灰 `#F6F6F6`、纯黑 `#000000` / 暗夜黑 `#101820` 承担主视觉与阅读层次。
- **星河蓝品牌强调色 `#14C3FF`（≤ 6%）**：仅用于主品牌转化时刻（如「开始燃脂」、选中指示、核心数据高亮与 3D 展台径向光），**严禁作为大面积页面背景**。
- **科技光 / 辅助装饰与性能色（≤ 3%–30%）**：用于运动数据维度区分（燃脂、功率、静音、速度），不喧宾夺主。

### 3.2 核心 Design Tokens（`src/index.css`）

| 类别 | Token | 浅色值 | 暗色值 | 用途 |
| --- | --- | --- | --- | --- |
| **主操作 / 文本** | `--merach-black` / `--foreground` | `#000000` / `#18181B` | `#FFFFFF` / `#FAFAFA` | 主标题、实心主按钮、选中 Tab |
| **辅助说明文本** | `--merach-gray-7` | `#5F646A` | `#D4D4D8` | 正文次级说明、未选中 Tab（WCAG AA 5.97:1） |
| **次要弱化文本** | `--muted` | `#65656E` | `#9898A1` | 辅助描述、表单 helperText（WCAG AA 5.34:1） |
| **装饰 / 禁用灰** | `--merach-gray-6` / `--merach-gray-5` | `#97999B` / `#B1B3B3` | `#9898A1` / `#71717A` | 仅用于禁用态或非功能装饰，**禁止用于常规可读正文** |
| **品牌主色** | `--merach-primary` | `#14C3FF` | `#14C3FF` | 品牌点缀、焦点环、实底配纯黑字（10.28:1 AAA） |
| **品牌链接文字** | `--merach-primary-text` | `#0077A8` | `#14C3FF` | 浅色表面品牌链接（5.00:1 AA）；淡蓝底配 `#006B99`（5.00:1 AA） |
| **三阶浅色表面** | `--merach-white` / `--merach-gray-1` / `--merach-gray-surface` | `#FFFFFF` / `#F9F8F5` / `#F6F6F6` | `#141417` / `#161619` / `#141417` | 纯白卡片、暖白搜索/展台、中性灰画布 |
| **深色专题表面** | `--merach-studio-dark` / `--merach-drawer-dark` | `#040507` / `#111111` | `#040507` / `#111111` | 3D 硬件展台背景、移动端深色导航抽屉 |
| **分割线 / 边框** | `--merach-gray-3` / `--separator` | `#D9D9D6` / `#E9E9EC` | `rgba(255,255,255,0.14)` / `0.07` | 卡片描边、输入框默认边框、Tab 底轨 |

### 3.3 运动性能与语义色板（WCAG 2.1 AA/AAA 实测达标）

| 语义 | 实底背景 + 文字 | 实底对比度 | 浅色淡底文字（`10%–12%` 底） | 浅色淡底对比度 | 暗色淡底文字 |
| --- | --- | --- | --- | --- | --- |
| **主操作 Primary** | `#000000` + `#FFFFFF` | **21.00:1 (AAA)** | `#18181B` | **16.39:1 (AAA)** | `#FAFAFA` |
| **品牌 Brand** | `#14C3FF` + `#000000` | **10.28:1 (AAA)** | `#006B99`（纯白/灰链接 `#0077A8`） | **5.00:1 (AA)** | `#14C3FF` (`7.37:1`) |
| **功率 / 成功 Success** | `#08D994` + `#000000` | **11.36:1 (AAA)** | `#066A50` | **6.01:1 (AA)** | `#08D994` (`8.03:1`) |
| **燃脂 / 促销 Warning** | `#FF7049` + `#000000` | **7.67:1 (AAA)** | `#B93812` | **5.13:1 (AA)** | `#FF7049` (`5.72:1`) |
| **错误 / 危险 Danger** | `#D32F2F` + `#FFFFFF` | **4.98:1 (AA)** | `#B71C1C` | **5.88:1 (AA)** | `#FF6B66` (`6.09:1`) |
| **速感 / 信息 Info** | `#179DFC` + `#000000` | **7.26:1 (AAA)** | `#006B99` | **5.00:1 (AA)** | `#179DFC` |

> **红线规则**：
> 1. **禁止白字压星河蓝 `#14C3FF`**（对比度仅 `2.04:1`，严重不达标），星河蓝实底按钮、徽标、标签必须配纯黑字 `#000000`。
> 2. **功能性文本与点缀色严格区分**：所有可读文字、按钮、链接、导航项必须 ≥ `4.5:1`（AA）；`#14C3FF` 装饰光晕、`#D9D9D6` 装饰分割线、禁用态 `opacity: 0.40` 属于允许低对比度的视觉点缀或豁免项。

---

## 4. 字体与排版规范（Typography）

- **主字体族**：全端统一开源可商用无衬线字体 **Inter Variable（300–800，OFL 1.1）**，中文回退 `PingFang SC` → `Hiragino Sans GB` → `Microsoft YaHei`。
- **OpenType 特性**：全局启用 `font-feature-settings: "cv02", "cv03", "cv04", "cv11"`；所有价格、时长、心率、卡路里、阻力档位、日期、表格数字、分页码必须加 `tabular-nums`（`font-variant-numeric: tabular-nums`）防止数字跳动。
- **字重层级**：`400 Regular`（正文） / `500 Medium`（按钮、导航、标签） / `600 SemiBold`（小标题、卡片标题、数据强调） / `700 Bold`（营销主 KV 标题）。
- **负字距规则**：大号展示标题与按钮/Tab 导航统一收紧字距 **`letter-spacing: -0.02em`**，增强工业级紧凑利落感。
- **流式字号参考（官网首页）**：桌面端 `1280px–1920px` 采用 `clamp()` 流式字号（`--fs-700` Hero 主标题至 `--fs-50` 微标），正文基线 `14px`–`15px`（行高 `1.5`–`1.65`），行宽阅读区控制在 `45–65ch`。

---

## 5. 圆角规范（Radius）

Merach 视觉气质为**利落克制的专业运动工程美学**，严禁无节制套用全圆角大胶囊：

| 层级 | Token | 圆角值 | 适用组件与场景 |
| --- | --- | --- | --- |
| **微圆角 · 按钮与控件** | `--merach-radius-btn` | **`4px`** | `Button`（默认）、`Input`（表单）、`InputNumber`、`InputTag`、`Select`、`Cascader`、`DatePicker`、`TimePicker`、`ColorPicker`、`TreeSelect`、`Tag`（默认角标）、`Checkbox`、`Pagination`、`Tooltip`、`Menu` 选中块、内嵌媒体图 |
| **标准圆角 · 展台与卡片** | `--merach-radius-card` | **`6px`** | `Card`、`ProductCard`、`Alert`、`Notification`、`Upload` 拖拽区、`Table` / `List` / `Descriptions` / `Transfer` / `Calendar` / `Carousel` 容器、所有下拉与 `Popover` / `Popconfirm` 浮层面板 |
| **大圆角 · 强浮层弹窗** | `--merach-radius-modal` | **`16px`** | `Dialog` 模态弹窗（`.modal-card`）、`Drawer` 顶部/底部抽屉外露角（左右侧抽屉贴边 `0px` 直角） |
| **胶囊与正圆 · 特定交互** | `--merach-radius-pill` | **`200px` / `50%`** | `Search` 官网搜索栏、`Input shape="pill"` 邮件订阅框、`Tag shape="pill"` 搜索推荐词、`Toast` / `Message` 黑底白字轻提示、`Carousel` 圆形箭头、`Avatar` / `Badge` / `Switch` |

> **关键约束**：
> - **内圆角 ≤ 外圆角**：如 `ProductCard` 外层 `6px`，内部图片区与角标 `4px`。
> - **等高按钮铁律**：所有 `Button` 变体（无论实心还是描边）必须保留 `border: 1px solid transparent`，确保实心按钮与描边按钮并排 **0px 高度差**。

---

## 6. 布局、断点与间距节奏（Layout）

### 6.1 五档响应式断点

| 档位 | 视口区间 | 栅格列数 | 左右安全边距 | 列间距 | 适配要点 |
| --- | --- | --- | --- | --- | --- |
| **超大桌面** | `≥ 1920px` | 12 栏（内容最大 `1600px` 居中） | `160px` | `16px` | 锁定上限，防止超宽屏过度拉伸 |
| **流式桌面（核心）** | `1280px – 1919px` | 12 栏流式 | `clamp(32px, 8.3333vw, 160px)` | `clamp(12px, 0.8333vw, 16px)` | 1440 / 1366 / 1280 平滑过渡 |
| **紧凑桌面** | `1025px – 1279px` | 12 栏紧凑 | `32px` | `12px` | 压缩导航字号与工具栏间距 |
| **平板 Pad** | `768px – 1024px` | 8 栏（双列卡片） | `24px` | `16px` | 切换抽屉导航，品类卡改 2 列 |
| **移动端 MO** | `≤ 767px`（`390px` 基准） | 4 栏（单列堆叠） | `16px` | `12px` | 关键操作热区 **≥ `44×44px`** |

### 6.2 区块纵向节奏

- 区块顶距：`--section-pt: clamp(64px, calc(12.5vw - 80px), 160px)`（`@1440px` 实算 `100px`）
- 标题与内容间距：`--section-gap: clamp(22px, 2.0833vw, 40px)`（`@1440px` 实算 `30px`）

---

## 7. 效果、层级与动效规范（Effects）

### 7.1 阴影与材质

- **卡片默认无阴影**：生成界面时，`Card` 与 `ProductCard` 在静置状态下**默认不带投影**，仅通过官网三阶表面色（`#FFFFFF` / `#F9F8F5` / `#F6F6F6`）与 `1px` `--merach-gray-3` 细描边区分层级。
- **卡片官方投影参数（PC 悬浮 / 指定常驻）**：
  - 浅色模式：`--merach-shadow-card` / `--merach-shadow-card-hover` = **`0 4px 16px 0 rgba(156, 164, 172, 0.3)`**（设计稿参数：`X: 0`，`Y: 4`，`模糊: 16`，`扩展: 0`，`#9CA4AC` @ `30%`）。
  - 暗色模式：`0 4px 16px 0 rgba(0, 0, 0, 0.45)`。
  - **触发条件**：仅在 **PC 端精准指针悬浮**（`@media (hover: hover) and (pointer: fine)`，`hoverable` 或 `shadow="hover"`，可配合 `translateY(-3px)` 抬升），或**特定重点卡片有明确需求时**（显式传入 `shadow="always"`）使用。
- **模态强投影**：`--merach-shadow-modal: 0 24px 60px rgba(0, 0, 0, 0.24)` + 遮罩 `backdrop-filter: blur(4px)`。
- **吸顶毛玻璃**：Sticky Header 滚动后启用 `backdrop-filter: blur(12px)`；深色 Hero 描边按钮 `outline-white` 启用 `backdrop-filter: blur(2px)`。

### 7.2 动效曲线与交互反馈

- **短促交互**：`--merach-transition-fast: 0.2s ease`（按钮 hover `opacity: 0.88`、active `scale(0.98)`、颜色与边框切换）。
- **面板与位移**：`--merach-transition-med: 0.35s cubic-bezier(0.22, 1, 0.36, 1)`（卡片抬升、抽屉滑入、轮播切换、折叠面板）。
- **键盘焦点环**：全站交互控件禁用默认浏览器虚线，统一 **`focus-visible: outline: 2px solid #14C3FF; outline-offset: 2px`**；输入框聚焦采用 `#14C3FF` 边框 + `20%` 星河蓝外环。
- **减弱动效尊重**：所有位移动画统一使用 `motion-safe:`，自动尊重系统 `prefers-reduced-motion`。

### 7.3 Z-Index 四级层级栈

| 层级 | `z-index` | 用途 |
| --- | --- | --- |
| 媒体叠层 | `2 – 10` | Hero 渐变遮罩、ProductCard 角标、Watermark 水印 |
| 浮层下拉 | `40 – 50` | Dropdown、Select、Popover、Tooltip、DatePicker |
| 吸顶导航 | `60` | 桌面 / 移动端 Sticky Header |
| 模态与抽屉 | `100` | Dialog、Drawer、全屏搜索与灯箱预览 |
| 全局轻提示 | `120` | Toast、Message / MessageList 顶部黑底胶囊 |

---

## 8. 组件库全景清单（63 个公开组件）

> 统一导入路径：`import { Button, Card, Table, ... } from '@/components/merach-ui';`
> 应用入口需引入：`import './index.css';`

### 8.1 原子层 Atoms（工具与媒体保护）

| 组件 / 工具 | 核心能力与默认约束 |
| --- | --- |
| `MERACH` / `cn` / `useControllableState` | 官方色彩与圆角常量、类名拼接、受控/非受控状态统一 Hook |
| `Image` | 固定 `aspectRatio` 防抖动、懒加载脉冲占位、错误回退、可选全屏灯箱预览（默认 `4px` 圆角） |
| `Watermark` | SSR 安全 SVG `mask-image` 平铺保护水印，自动适配深浅主题、旋转外接框防裁切 |

### 8.2 分子层 Molecules（基础交互控件）

| 分组 | 组件列表 | 关键设计约束 |
| --- | --- | --- |
| **通用按钮** | `Button`、`Link`、`Empty` | `Button` 默认 `4px`、内置 `1px` 透明边框、含 `white` / `outline-white` 深色 Hero 变体；`Link` 浅色品牌青 `#0077A8` |
| **输入类** | `Input`、`InputNumber`、`Search`、`AutoComplete`、`InputTag`、`Upload` | 表单默认 `4px`，官网 `Search` 与订阅输入用 `200px` 暖白胶囊（`#F9F8F5`）；`Upload` 为 `6px` 虚线拖拽区 |
| **选择类** | `Checkbox` / `CheckboxGroup`、`Radio` / `RadioGroup`、`Switch`、`Rate`、`Slider`、`Dropdown`、`Select`、`Cascader`、`TimePicker`、`DatePicker`、`ColorPicker`、`TreeSelect` | 触发器统一 `4px`，浮层面板统一 `6px` + Escape/点击外部关闭；数值、日期与时间全部 `tabular-nums` |
| **数据展示** | `Avatar`、`Badge`、`Tag`、`Progress`、`Price` | `Tag` 默认 `4px` 角标（可选 `pill`）；`Badge` 品牌实底配纯黑字；`Price` 促销价使用 AA 深暖橙 `#B93812` |
| **局部导航** | `Tabs`、`Breadcrumb`、`Steps`、`Anchor`、`Pagination` | `Tabs` 默认官网极简下划线（`line`：`#D9D9D6` 底轨 + `#000000` 激活条）；`Anchor` `1px` 左轨 + `2px` 激活指示 |
| **通知反馈** | `Dialog`、`Drawer`、`Alert`、`Toast`、`Message` / `MessageList`、`Notification`、`Popover`、`Popconfirm`、`Tooltip`、`Result`、`Skeleton` | `Dialog` `16px` / `max-w-[520px]`；`Drawer` 支持 `tone="dark"`（`#111111`）；`Toast`/`Message` 为 `200px` 黑底白字胶囊（`z-[120]`）；`Notification`/`Popover`/`Popconfirm` 为 `6px` 浮层 |

### 8.3 组织层 Organisms（复合组件与业务区块）

| 组件 | 核心能力与默认约束 |
| --- | --- |
| `Menu` | 垂直/水平双模式、折叠图标栏、内置 `#111111` 深色导航模式，垂直激活态 `4px` 实心反色块 |
| `PageHeader` | 面包屑、返回按钮（`4px`）、标题/标签、右侧操作与底部扩展槽 |
| `Form` / `FormItem` | Context 驱动垂直/水平表单、规则校验（`required`/`minLength`/`pattern`/自定义校验）与 AA 错误提示 |
| `Transfer` | 双栏穿梭框（`6px` 面板、`4px` 复选框与移动按钮）、内置搜索与 `tabular-nums` 计数 |
| `Card` | `6px` 圆角、`white`/`warm`/`neutral` 三阶官网表面、**默认无阴影**，`shadow` 支持 `none`/`hover`/`always`，`hoverable` 启用 `-3px` 抬升与 PC 悬浮投影（`0 4px 16px 0 rgba(156,164,172,0.3)`） |
| `ProductCard` | `6px` 外框 + `4px` 媒体区与角标 + 评分 + 性能指标进度条 + 促销价 + 等高双按钮；默认静置无阴影，PC 鼠标悬浮呈现官方投影（支持 `shadow` 切换） |
| `Table` | 泛型数据表格、`6px` 外框、列排序（`aria-sort`）、行多选、斑马纹/边框/紧凑模式、数字列右对齐 `tabular-nums` |
| `List` | 结构化列表（头像/标题/描述/元信息/操作），支持可点击整行与分割线开关 |
| `Descriptions` | 硬件参数规格表（`6px` 外框、`#F9F8F5` 标签底、支持 `span` 跨列与 1/2/3 列布局） |
| `Collapse` | `grid-template-rows` 无抖动高度过渡、手风琴单开/多开与 `extra` 插槽 |
| `Comment` | 商品评价与社区评论（星级、已购徽标、点赞状态、嵌套官方回复左轨） |
| `Carousel` | `6px` 主视觉轮播、平滑位移动画、圆形箭头、自动播放（悬停/聚焦暂停）与键盘切换 |
| `Timeline` | 物流/固件/训练记录时间轴（左排/交替、`tabular-nums` 时间戳、带图标的非纯色语义节点） |
| `Tree` | 完整 `role="tree"` / `roving-tabindex` 键盘树、父子联动勾选与连接线模式 |
| `Calendar` | 运动打卡月历（`6px` 容器、周一首列、多色调事件胶囊 / 紧凑圆点、`4px` 黑底选中日） |

---

## 9. 团队协作、AI 调用与审核验收流程

### 9.1 开发者与 AI 调用约定

1. **禁止手写重复基础控件**：所有按钮、表单、浮层、表格、日历、反馈组件一律从 `@/components/merach-ui` 导入，严禁在业务页面重新拼写裸 `<button>` 或私自定义圆角/阴影。
2. **AI 研发入口**：任何 AI Coding Agent（Claude Code / Codex / Cursor / Antigravity）在接手业务开发前，应先读取：
   - [llms.txt](./llms.txt)（速查约束与组件索引）
   - [manifest.json](./src/components/merach-ui/manifest.json)（完整 Props、枚举与可编译示例）
   - 文档站右上角「Copy for LLM」按钮可直接一键复制同一份 `llms.txt`。

### 9.2 规范状态流转与上线验收清单

- **状态定义**：`todo（待建）` → `review（待审核）` → `done（已完成）`。目前所有新补充的基础规范（Layout / Radius / Effects）与 58 个交互组件页均标记为 **`待审核`**，经设计负责人逐项核对视觉与交互后即可切为 `done`。
- **上线自检清单**：
  - [ ] 圆角是否严守 `4px / 6px / 16px / 200px` 体系且无外小内大？
  - [ ] 浅色与暗色主题下，所有可读文本与交互按钮是否达到 WCAG 2.1 AA（`≥ 4.5:1`）？
  - [ ] 星河蓝 `#14C3FF` 占比是否 `≤ 6%`，且其上文字是否为纯黑 `#000000`？
  - [ ] 所有数字、价格、日期、时间、计数是否启用 `tabular-nums`？
  - [ ] `npm run typecheck && npm run build` 是否 0 报错通过？
