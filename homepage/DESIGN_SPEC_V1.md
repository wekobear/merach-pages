# MERACH 官网首页 V1 视觉与交互设计规范（Design System Specification）

> **适用范围**：MERACH 智能家庭健身官网 V1（`index.html` / `styles.css` / `script.js` / `p16-3d.js`）
> **设计基准**：Desktop PC `1920px`（Figma 原稿上限） / `1440px`（主流笔记本 `0.75×` 一屏流体比例） / Tablet `768px–1024px` / Mobile `390px`（独立精修断点）
> **审核状态**：已对照源码完成全量核查，并经本机 Claude Code 初审与 **Claude Opus 5.5** 复审逐项修订定稿；文中已严格区分 **`【已实现】`**（当前原型现状）与 **`【待落地】`**（生产/Shopify 落地要求）。

---

## 1. 设计理念与视觉基调

MERACH V1 首页围绕 **“静谧居家美学 × 商业级精密工程”** 构建视觉体系：

1. **极简黑白为主骨架**：以纯白（`#FFFFFF`）、暖灰（`#F9F8F5`）与中性浅灰（`#F6F6F6`）交替划分模块，减少显性分割线；一级标题、核心 CTA 与激活态控件采用高对比纯黑（`#000000`）。
2. **品牌青蓝克制点睛**：MERACH 品牌主色 `#14C3FF` 集中用于新品徽章、3D 影棚高光与轨道交互、深底强调文字与品牌氛围渐变，确保高端克制感。
3. **白底居家与纯黑影棚的节奏反差**：生活化模块采用明亮留白；旗舰力量产品（P16 3D 轨道展台）切入 `#040507` 纯黑影棚，形成全页视觉重心。
4. **流体等比适配，零布局跳动（CLS = 0）**：桌面端 `1280px–1920px` 通过 `clamp()` 等比缩放；Tab 切换、轮播推进与异步图片加载均锁定容器几何尺寸，杜绝页面跳动。

---

## 2. 色彩系统（Color Tokens）

### 2.1 基础与语义色板（严格对应 `styles.css:6-16`）

| Token 变量 | 色值 | 语义角色与实际使用场景 |
| --- | --- | --- |
| `--white` | `#FFFFFF` | 页面主背景、深底主文字、卡片底色、首屏实心反白按钮底色、Hero 圆形箭头描边 |
| `--black` | `#000000` | 一级标题、核心正文、深色实心按钮底色、激活态 Tab 文字与下划线、轮播激活态圆形按钮描边 |
| `--primary` | `#14C3FF` | 品牌青蓝：3D 展台高光/轨道节点/系列条、`.featured-badge` 底色、购物车角标底色、短文字链 `.link-cyan` |
| `--gray-1` | `#F9F8F5` | 暖灰表面色：`#awards` 奖项区、`#guidance` 指南区、Training Goals 卡片底、Newsletter 胶囊输入框底、移动端 Support 卡片底 |
| `--gray-surface` | `#F6F6F6` | 中性浅灰表面色：`#category-bar` 模块底色、桌面端 Support 卡片底色、搜索建议标签底色 |
| `--gray-3` | `#D9D9D6` | Tab 轨道默认底线（`.tab-track`）、搜索弹窗输入框边框、搜索标签 Hover 态、表单分割线 |
| `--gray-5` | `#B1B3B3` | Hero 轮播指示条未填充底色、轮播圆形按钮禁用/静默态（`.carousel-circle-btn.is-muted`）描边 |
| `--gray-6` | `#97999B` | 未激活 Tab 文字、弱提示说明 |
| `--gray-7` | `#5F646A` | 模块副标题、卡片正文描述、弹窗正文、页脚次要导航链接 |

### 2.2 专属场景色、渐变与遮罩（严格核对源码行号）

| 场景 | 色值 / 渐变定义 | 源码对应位置 |
| --- | --- | --- |
| **Hero 左侧遮罩** | `linear-gradient(to left, rgba(0, 0, 0, 0) 2.857%, rgba(0, 0, 0, 0.3) 100%)` | `styles.css:348`（保障首屏白色主标题可读性） |
| **Future 左侧遮罩** | `linear-gradient(to left, rgba(0, 0, 0, 0) 3.662%, rgba(0, 0, 0, 0.45) 100%)` | `styles.css:2866`（`#leading-future` 左侧文字压暗） |
| **Future 右侧遮罩** | `linear-gradient(to right, rgba(0, 0, 0, 0) 3.662%, rgba(0, 0, 0, 0.1) 100%)` | `styles.css:2876` |
| **3D 影棚背景** | `#040507` + `radial-gradient(ellipse 68% 48% at 50% 56%, rgba(28,38,52,0.45) 0%, #040507 72%)` | `styles.css:1603, 1658`（方案 C 纯黑影棚） |
| **3D 系列顶条** | `linear-gradient(90deg, #007BB5 0%, #0BA8E6 50%, #14C3FF 100%)` | `styles.css:1614` |
| **App 互联渐变** | `linear-gradient(180deg, #F6F6F6 0%, #EDFAFF 100%)` | `styles.css:2805`（`#smart-connectivity`） |
| **页脚冰蓝渐变** | `linear-gradient(10.78deg, rgb(240, 251, 255) 8.83%, rgb(255, 255, 255) 59.12%)` | `styles.css:3046`（`#footer`） |
| **吸顶导航白底** | `rgba(255, 255, 255, 0.96)` + `backdrop-filter: blur(12px)` + `border-bottom: rgba(0,0,0,0.08)` | `styles.css:392-398` |
| **移动端抽屉** | 面板 `#111111` + 背景遮罩 `rgba(0, 0, 0, 0.56)` + `blur(4px)` | `styles.css:3459-3480` |

### 2.3 WCAG 无障碍对比度硬性约束
- **正文灰阶底线**`【已实现】`：白底/浅灰底上正文最低使用 `--gray-7`（`#5F646A`，对白底对比度约 `5.9:1`，通过 WCAG AA）；禁止使用 `--gray-5` 或 `--gray-6` 承载正文或核心操作文案。
- **品牌青 `#14C3FF` 对比度修正**：`#14C3FF` 在纯白底上的对比度仅为 **`2.04:1`**（不满足 WCAG AA 的 `4.5:1` 普通文字 / `3:1` 大文字要求）：
  - `【已实现】` `#14C3FF` 适用于**深底（`#040507` / `#000000`）高亮文字（对比度 `10.3:1`）**、**背景色块配纯黑字**（如 `.featured-badge`，黑字对 `#14C3FF` 对比度 `10.3:1`）及图标/边框装饰。
  - `【待落地】` 生产环境/Shopify 落地时，白底上的 `.link-cyan` 应引入深青语义变量 `--primary-text: #0077A8`（对白底对比度 **`4.9:1`**，符合 WCAG AA），视觉同色系且清晰可读。
- **占位底色中性化**`【待落地】`：现有原型中 `.moment-media`（`#6E3838`）、`.review-card`（`#631E1E`）、`.blog-media`（`#421919`）为开发期调试占位色；生产落地须统一替换为中性加载底色 `--gray-1`（浅色卡片）或 `#14171D`（深色图文卡片）。

---

## 3. 字体与排版系统（Typography）

### 3.1 字体家族与全局规范
- **字体栈**：`--font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;`
- **字重体系**：`400`（正文/默认按钮）、`500`（导航/商品名/徽章）、`600`（小模块标题/卡片标题）、`700`（Hero 主标题/大模块标题）。
- **字距策略**：桌面端标题与界面文案统一 `-0.02em`；移动端主标题原型显式写法为 `-0.52px` / `-0.64px`（等效 `-0.02em`），例外：移动端 `.goal-tag` 为 `letter-spacing: 0`（`styles.css:4282`）；工程落地建议主标题字距统一收敛为相对单位 `-0.02em`。
- **大小写规则**：全站界面文案统一 Title Case（`body { text-transform: capitalize; }`）；表单用户输入区（`input[type="email"]`、`input[type="search"]`、未来新增 `textarea`）强制 `text-transform: none`，避免干扰用户真实大小写输入。

### 3.2 桌面端流体字阶与移动端对应表

> 注意区分 **`:root` 移动端 Token 值** 与 **具体组件的移动端覆盖字号**，避免实现混淆。

| Token | 桌面流体公式 | 1440px 实算 | 1920px 上限 | 移动端 `:root` Token | 移动端关键组件覆盖值（`≤767px`） |
| --- | --- | --- | --- | --- | --- |
| `--fs-700` | `clamp(32px, 2.5vw, 48px)` | `36px` | `48px` | 沿用下限 `32px` | `.hero-title`: `32px`（`700`，行高 `1.1`） |
| `--fs-600` | `clamp(28px, 2.0833vw, 40px)` | `30px` | `40px` | 沿用下限 `28px` | `.section-title`: **`26px`**（`700`，行高 `1.1`） |
| `--fs-500` | `clamp(20px, 1.4583vw, 28px)` | `21px` | `28px` | 沿用下限 `20px` | `.section-title-sm`: **`26px`**；`.newsletter-title`: **`24px`**（`styles.css:4810`） |
| `--fs-400` | `clamp(18px, 1.25vw, 24px)` | `18px` | `24px` | 沿用下限 `18px` | `.hero-subtitle` / `.support-label` / `.category-card-title`: `18px`；`.goal-tag`: **`16px`** |
| `--fs-300` | `clamp(14px, 0.9375vw, 18px)` | `14px` | `18px` | 沿用下限 `14px` | 商品名/描述: `14px–16px` |
| `--fs-200` | `clamp(14px, 0.8333vw, 16px)` | `14px` | `16px` | **`16px`** | 导航/Tab/链接/弹窗正文: `16px`；移动端 Hero 按钮: **`14px`** |
| `--fs-100` | `clamp(13px, 0.7292vw, 14px)` | `13px` | `14px` | **`14px`** | 标准按钮/表单输入/页脚链接/Toast: `14px` |
| `--fs-50` | `12px` | `12px` | `12px` | `12px` | Badge 徽章、角标、版权辅助文案: `12px` |

### 3.3 文本溢出与多语言截断策略
- **单行 UI 标签**`【已实现】`：导航项、按钮、Tab、桌面端 Support 标签采用 `white-space: nowrap` 防止按钮折行变形；平板及移动端（`≤1024px`）对 `.support-label` 开放 `white-space: normal` 允许自然换行。
- **卡片标题与多行摘要**`【待落地】`：当前原型尚未写死 `-webkit-line-clamp`；生产落地（尤其涉及德语/法语等 Shopify 多语言站点）须统一约束最大行数（标题 `≤2` 行，正文摘要 `≤3` 行，评价引言 `≤4` 行）配合 `overflow: hidden`，防止文案变长撑破卡片高度。
- **数字等宽对齐**`【已实现】`：大标题数字启用 `font-feature-settings: "lnum" 1, "tnum" 1`，角度读数（`#svcAngleReadout`）启用 `font-variant-numeric: tabular-nums`；后续新增价格与倒计时须沿用此规则。

---

## 4. 布局栅格与响应式断点（Layout & Breakpoints）

### 4.1 容器与间距体系

> 移动端（`≤767px`）`:root` 仅重写了 `--container-pad`（`16px`）及部分字阶 Token，`--section-pt` 与 `--section-gap` 在 `390px` 下分别触及 `clamp()` 下限 **`64px`** / **`22px`**；部分模块（如 `.section-reviews`）在组件层单独覆盖为 `80px` / `24px`（`styles.css:3964-3968`）。

| Token | 桌面流体公式 | 1440px 实算 | 1920px 上限 | 390px `:root` 实算 | 移动端组件覆盖与职责 |
| --- | --- | --- | --- | --- | --- |
| `--container-max` | `1600px` | `1600px` | `1600px` | `100%` | 内容区最大宽度（不含左右 padding） |
| `--container-pad` | `clamp(32px, 8.3333vw, 160px)` | `120px` | `160px` | `16px` | 页面左右安全留白（移动端显式重写） |
| `--section-pt` | `clamp(64px, calc(12.5vw - 80px), 160px)` | `100px` | `160px` | **`64px`** | 区块纵向大节奏间距（`.section-reviews` 等组件单独覆盖为 `80px`） |
| `--section-gap` | `clamp(22px, 2.0833vw, 40px)` | `30px` | `40px` | **`22px`** | 区块标题栏与主内容间距（多数移动端模块组件级覆盖为 `24px`） |
| `--grid-gap` | `clamp(12px, 0.8333vw, 16px)` | `12px` | `16px` | `12px` | 卡片列间距（Gutter） |

### 4.2 响应式断点规范

| 断点区间 | 目标终端 | 核心布局变更 |
| --- | --- | --- |
| **`≥ 1920px`** | 宽屏显示器 | 锁定 Figma 原稿上限（`1600px` 内容区 + `160px` 边距） |
| **`1280px – 1919px`** | 主流桌面 / 笔记本（含 `1440px`） | `clamp()` **流体等比缩放区间**，完整水平导航、Support `6×1`、Goals `3×1`、Category `5×1` |
| **`1025px – 1279px`** | 紧凑桌面视口 | 桌面结构不变，但多数 `clamp()` 已触及下限，转为**固定最小值**（非继续等比缩小） |
| **`768px – 1024px`** | 平板端 | 顶栏图标固定 `22px`、Support 切换为 `3×2`、页脚底部栏纵向排列 *（`【待落地】` 当前顶栏媒体查询为 `max-width: 1023px` 而全局平板为 `max-width: 1024px`，工程落地统一收敛为 `max-width: 1024px`）* |
| **`≤ 767px`** | 移动端（`390px` 精修） | 隐藏 `.main-nav` 启用汉堡菜单与 `#111111` 侧滑抽屉；Support 切为 `2×3`；Category/Moments/Reviews/Guidance 均为横向手势滑动；Footer 链接区切为手风琴 |

### 4.3 移动端（`≤ 767px`）关键尺寸速查

| 元素 | 移动端尺寸规格 | 备注 |
| --- | --- | --- |
| 顶栏内边距 & 占位高度 | `padding: 12px 16px`，占位 `44px` | 紧贴顶部透明浮层 |
| 品牌 Logo（`.brand-logo-img`） | `97px × 20px` | 桌面端为 `clamp(84px, 5.538vw, 106.333px)` |
| 顶栏图标与菜单 | 搜索/账号/购物车 `22×22px`，菜单渲染 `40×40px` | 按钮盒当前 `36×36px`，见 §9.3 触控热区升级建议 |
| Hero 按钮 | `min-height: 44px; padding: 10px 20px; font-size: 14px` | 双按钮等高，`4px` 圆角 |
| Support 权益卡片 | `2×3` 网格，`min-height: 140px; padding: 16px; gap: 16px` | 图标 `48×48px`，背景 `--gray-1` |
| 侧滑抽屉（`.drawer-panel`） | `width: min(320px, 85vw); height: 100%; padding: 20px 24px` | 右侧滑出，链接 `18px` |

---

## 5. 圆角、阴影与层级体系（Radius, Elevation & Z-Index）

### 5.1 圆角规范
- **所有主要操作按钮（`.btn-pill`、3D 工具栏按钮）**：全局统一 **`4px`**。
- **主展台容器（`.system-variant-c`）**：`6px`（内嵌卡片/徽章 `4px`）。
- **强浮层模态弹窗（`.modal-card`）**：`16px`。
- **胶囊型输入与微控件**：Newsletter 胶囊栏、搜索输入框、搜索标签、Toast 为 `200px`；圆形箭头与角标为 `50%` / `999px`。

### 5.2 阴影与毛玻璃规范
- **吸顶顶栏**：`box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); backdrop-filter: blur(12px);`
- **卡片 Hover 抬升**：
  - Category 卡片：`transform: translateY(-3px); box-shadow: 0 12px 28px rgba(0, 0, 0, 0.08);`（内图 `scale(1.045)`）
  - Support 卡片：`transform: translateY(-2px); background: #F0F0EE;`
  - Moments 卡片：内图 `transform: scale(1.035)`（`0.55s` 缓动）
- **居中模态弹窗**：`box-shadow: 0 24px 60px rgba(0, 0, 0, 0.24);`
- **App 多设备悬浮投影**：双层 `drop-shadow(18px 26px 32px rgba(0,0,0,0.12)) drop-shadow(6px 10px 12px rgba(0,0,0,0.07))`

### 5.3 Z-Index 层级表
- `z-index: 2 ~ 10`：局部媒体叠加层、渐变遮罩、Hero 指示器与左右切换箭头
- `z-index: 60`：固定吸顶导航栏（`.site-header`）
- `z-index: 100`：模态弹窗与侧滑抽屉遮罩（`.modal-backdrop` / `.drawer-backdrop`）
- `z-index: 120`：全局轻提示（`.toast`）

---

## 6. 核心组件与交互规范（Core Components）

### 6.1 顶部吸顶导航栏（`#siteHeader`）
- **双态显色切换**：
  - 首屏（`scrollY ≤ 20`）：背景透明，文字 `#FFFFFF`，Logo 与 `.header-icon-dark-src` 通过 `filter: brightness(0) invert(1)` 反白，`.header-menu-svg` 保持原生白色。
  - 吸顶（`scrollY > 20`，添加 `.is-scrolled`）：白底毛玻璃，文字 `#000000`，Logo 与 `.header-menu-svg` 通过 `filter: brightness(0)` 转黑，`.header-icon-dark-src` 恢复 `filter: none` 原生黑线。
- **右侧动作栏顺序与尺寸**：`Search` → `Account` → `Cart`（移动端追加 `Menu`）。
  - 桌面端 `.header-icon-svg` 统一渲染 `clamp(22px, 1.354vw, 26px)`，间距 `clamp(18px, 1.4583vw, 28px)`。
  - 购物车角标 `#headerCartBadge`：`【已实现】` 默认 `hidden`（空车不显示），严禁对其施加反色滤镜；当前原型显式样式为 `#14C3FF` 底配 `#FFFFFF` 11px 白字（对比度仅 `2.04:1`，与 §2.3 冲突）。`【待落地】` 生产上线须修正为 **`#14C3FF` 底配 `#000000` 黑字（`10.3:1`）** 或 **`#0077A8` 底配 `#FFFFFF` 白字（`4.9:1`）**。

### 6.2 按钮体系（`.btn-pill`）
- **等高硬性约束**：基类 `.btn-pill` 必须携带 `border: 1px solid transparent; border-radius: 4px;`，保证 `.btn-white` 与 `.btn-outline-white` 并排时高度像素级一致（`0px` 落差）。
- **档位尺寸**：
  - 默认：`clamp(9px, 0.625vw, 12px) clamp(18px, 1.25vw, 24px)`（`--fs-100`）
  - 大号（`.btn-lg` / Hero CTA）：`clamp(12px, 0.8333vw, 16px) clamp(24px, 1.6667vw, 32px)`（`--fs-200`）
  - 小号（`.btn-sm`）：`clamp(8px, 0.5208vw, 10px) clamp(16px, 1.0417vw, 20px)`（`--fs-100`）
- **状态规范**：`【已实现】` Default / Hover（实心 `opacity: 0.88`，白描边 `rgba(255,255,255,0.12)`）/ Active（`scale(0.98)`）；`【待落地】` Focus（见 §9.2）/ Disabled（`opacity: 0.4; pointer-events: none; cursor: not-allowed`）。

### 6.3 Tab 切换器（`.tab-switcher`）
- `.tab-list` 必须声明 `position: relative`，确保激活条读取 `activeBtn.offsetLeft` 相对列表精准定位。
- **零跳动铁律**：如 `#category-bar` 中 `By Equipment`（实景图）与 `By Goal`（白底产品抠图）切换时，保持完全相同的卡片与 `4:3` 媒体区尺寸（实测高度差 `0.00px`），抠图置于 `.category-cutout-stage`（`height: 92%; aspect-ratio: 1/1`）内居中显示。

### 6.4 轮播与跑马灯控件
- **Hero 倒计时指示条**：`HERO_AUTOPLAY_MS = 6000`（`6s`），使用 `requestAnimationFrame` 驱动 `.hero-indicator-fill` 宽度 `0% → 100%`；手动点击箭头或指示条立即清零重计；`document.hidden` 时暂停。
- **Awards 无缝跑马灯**：双组等宽 `.awards-group` 配合 `awardsMarqueeRTL 28s linear infinite` 从右往左滚动，悬停暂停。
- **Reviews 评价流**：克隆一倍卡片形成闭环，每帧 `0.65px` 匀速左滚；支持悬停暂停、鼠标按住左右拖拽（`cursor: grab / grabbing`）及触控滑动；事件委托确保克隆卡片的播放按钮可触发视频评价弹窗。

### 6.5 表单与输入框五态规范（Newsletter / Search）
| 状态 | 实现状态 | 视觉表现 | 适用组件 |
| --- | --- | --- | --- |
| **Default** | `【已实现】` | 背景 `--gray-1`，边框 `transparent`（Newsletter）或 `1px solid var(--gray-3)`（Search），圆角 `200px` | `.email-input-group` / `.search-modal-input` |
| **Focus** | `【已实现】` | 容器 `:focus-within` / `:focus` 边框切为 `rgba(20, 195, 255, 0.55)` ~ `#14C3FF` | 键入激活态 |
| **Hover** | `【待落地】` | 边框加深至 `rgba(0, 0, 0, 0.22)` | 桌面端鼠标悬停 |
| **Error** | `【待落地】` | 边框 `#E53935`，下方显示 `12px` 红色错误提示（如 `Please enter a valid email address.`） | 邮箱格式校验失败 |
| **Disabled / Loading** | `【待落地】` | `opacity: 0.55; pointer-events: none`，提交按钮显示 `Submitting...` 防重复提交 | 表单异步提交态 |

### 6.6 弹窗、抽屉、Toast 与空/加载态规范
- **模态弹窗与抽屉（`#infoModal` / `#searchModal` / `#mobileMenuDrawer`）**：`【已实现】` 弹窗居中 `min(520px, 100%)` 白底 `16px` 圆角、点击遮罩或按 `Escape` 关闭、打开时锁定滚动（`body.style.overflow = "hidden"`），且 HTML 已具备 `role="dialog" aria-modal="true"`（`index.html:1398/1416/1436`）；`【待落地】` 键盘 **Focus Trap** 及关闭时焦点归还触发按钮。
- **Toast 轻提示（`#toast`）**：`【已实现】` 底部居中 `bottom: 24px`，黑底白字 `200px` 胶囊，`14px` 单行文案，默认停留 `3000ms` 自动消失，已声明 `role="status" aria-live="polite"`（`index.html:1449`）。
- **空态与加载态（Shopify 接入补充）**`【待落地】`：购物车空态展示清晰引导文案与「Explore Equipment」跳转按钮；搜索无结果展示热门品类快捷标签（`.search-tag`）；异步区块加载时采用 `--gray-surface` 骨架屏占位（尺寸严格锁定最终卡片比例）。

---

## 7. 图标、Logo 与媒体资产规范（Iconography & Media）

### 7.1 资产与图标尺寸总表（区分 SVG 原生尺寸与 CSS 渲染尺寸）

| 资产类别 | 具体图标 / 资产 | 原生尺寸（HTML/SVG） | 桌面渲染尺寸 | 移动端渲染尺寸 | 描边 / 风格 |
| --- | --- | --- | --- | --- | --- |
| **品牌 Logo** | `logo.svg` | `106.333 × 22` | 宽 `84px–106.333px` | `97 × 20px` | 纯色矢量，支持反色滤镜 |
| **顶栏搜索/账号** | `icon-new-search.svg` / `icon-new-account.svg` | `24 × 24` | `22–26px` | `22 × 22px` | 极简细线，原生黑色描边 |
| **顶栏购物车** | `icon-new-cart.svg` | **`22 × 22`**（`index.html:37`） | `22–26px` | `22 × 22px` | 与搜索/账号视觉字重一致 |
| **移动端菜单** | `icon-new-menu.svg` | `44 × 44`（内含留白） | 隐藏 | **`40 × 40px`**（`styles.css:525`） | 原生白色三横线，吸顶转黑 |
| **Support 权益图标** | `support-*.svg`（共 6 枚） | `64 × 64` | `44–64px` | `48 × 48px` | 统一 `stroke="#111111"`、`stroke-width="2.93333"` |
| **轮播方向箭头** | `hero-arrow-*.svg` / `carousel-arrow-*.svg` | `20 × 20` | `15–20px` | `20 × 20px` | 搭配圆形外框按钮 |

### 7.2 摄影与画幅比例规范
- **Hero 首屏**：`1920:780`（桌面高 `clamp(500px, 40.625vw, 780px)`）；`【待落地】` 生产上线须为首屏主图添加 `fetchpriority="high"` 优先加载 LCP 首帧。
- **Category Bar 卡片**：`4:3` 统一画幅；`By Equipment` 使用真实居家人物+器械实景摄影，`By Goal` 使用居中 `1:1` 产品白底抠图。
- **Training Goals 卡片**：`1:1`（`522.67 / 523`）正方形，保证 1440px 单屏完整展示。
- **Moments In Your Day 卡片**：`792 / 600` 全出血实景摄影，必须与 `Garage / Bedroom / Living Room` 房间环境严格一致。
- **Reviews 评价卡片**：竖屏 `523 / 640`，顶部头像+五星+播放键，底部压暗渐变承载白色引言。
- **Guidance 指南卡片**：主推首卡宽 `clamp(620px, 55.26vw, 1061px)`，常规卡宽 `clamp(305px, 27.24vw, 523px)`，统一高度 `clamp(330px, 29.167vw, 560px)`。
- **图片加载与性能**`【待落地】`：当前原型尚未添加懒加载属性；线上部署须对首屏外所有图片添加 `loading="lazy" decoding="async"`，并统一提供 WebP/AVIF + 响应式 `srcset`，单张背景图控制在 `≤ 250KB`、卡片图 `≤ 100KB`。

---

## 8. 首页 12 大模块规范速查表（核对源码实况）

| 序号 | 模块 ID | 背景色 | 布局形态与当前交互实况（含生产建议） |
| --- | --- | --- | --- |
| **01** | `#hero` | 深色全出血大图 | 6 秒 `rAF` 进度条自动轮播、左右圆箭头、等高 `4px` 双 CTA |
| **02** | `#category-bar` | `#F6F6F6` | 5 列 `4:3` 卡片，`By Equipment` 实景 ↔ `By Goal` 白底抠图（`0px` 高度跳动） |
| **03** | `#system-showcase` | `#FFFFFF` 外框 + `#040507` 展台 | 默认**方案 C · 3D 轨道展台**（Three.js 360° 拖拽 + 椭圆 4 节点 + `<`/`>` 切换 + X-Ray 透视）；保留 A/B/原版切换用于评审，上线时收敛为单一最终方案 |
| **04** | `#training-goals` | `#FFFFFF` | 3 列 `1:1` 目标卡（Competition / Weight Loss / Strength） |
| **05** | `#moments` | `#FFFFFF` | 横向滚动轮播 + 底部进度条与圆箭头；`Garage / Bedroom / Living Room` Tab 同步切换对应房间实景图与文案 |
| **06** | `#support` | `#FFFFFF`（卡 `#F6F6F6`） | **6 项权益完整网格**（`6×1` / `3×2` / `2×3` 无空位）：`0% APR Financing`、`HSA/FSA Eligible`、`30-Day Returns`、`2-Year Warranty`、`Lifetime Support`、`Free MERACH App` |
| **07** | `#awards` | `#F9F8F5` | Red Dot / Good Design / IDEA 奖项 `28s` 从右往左无缝跑马灯（悬停暂停） |
| **08** | `#reviews` | `#FFFFFF` | 无限无缝横向自动滚动（`0.65px/帧`）+ 鼠标拖拽/触控滑动；当前原型中 `Influencers / Consumers` Tab 执行**定位滚动**（`script.js:416-421`），生产接入 Shopify 后应按标签切换真实数据源 |
| **09** | `#smart-connectivity` | `#F6F6F6 → #EDFAFF` | 居中标题 + `4096:1511` 多端 App 互联悬浮展示 |
| **10** | `#leading-future` | 全幅沉浸大图 | 左侧 `45%` 暗遮罩 + 品牌 AI/AR 研发愿景 |
| **11** | `#guidance` | **`#F9F8F5`**（`styles.css:2924`） | **横向溢出轮播**（`.guidance-viewport`，非静态网格）：首卡 `2×` 宽带 `Featured` 青标 + 标准卡；`Getting Started` Tab 展示全部文章（`script.js:426`），其余 Tab 按分类筛选 |
| **12** | `#footer` | `#F0FBFF → #FFFFFF` | Newsletter 2 列胶囊订阅栏 + 多列链接（移动端手风琴）+ 版权与支付徽章 |

---

## 9. 动效、无障碍与 3D 降级规范

### 9.1 动效曲线与全站减弱动态（`prefers-reduced-motion`）
- **标准缓动**：`--transition-fast: 0.2s ease`；`--transition-med: 0.35s cubic-bezier(0.22, 1, 0.36, 1)`；图片缩放 `0.55s cubic-bezier(0.22, 1, 0.36, 1)`。
- **全站 `prefers-reduced-motion: reduce` 强制规则**：除已实现的 `.awards-track` 停止动画外，生产落地须同步覆盖：
  1. Hero 6 秒自动轮播暂停自动切帧（仅响应手动点击）；
  2. Reviews 评价流停止 `rAF` 自动滚动（保留手动横滑）；
  3. P16 3D 展台默认关闭 `autoRotate` 与杠铃上下微动。

### 9.2 键盘焦点（`:focus-visible`）规范`【待落地】`
- 当前原型尚未写入全局 `:focus-visible` 规则；生产落地须为所有交互元素（按钮、链接、Tab、轨道圆点、关闭键）补充清晰可见的键盘焦点环：
  ```css
  :is(a, button, input, [tabindex]):focus-visible {
    outline: 2px solid #14c3ff;
    outline-offset: 2px;
  }
  ```

### 9.3 移动端触控热区基线
- `【已实现】` 遵循 Apple HIG / WCAG 2.5.5，移动端 Hero 主按钮（`.hero-btn-*`）已达 `44px` 高。
- `【待落地】` 当前移动端顶栏 `.header-action-btn` 盒尺寸为 `36×36px`（`styles.css:3814`），生产落地须扩展为 `44×44px` 透明点击热区（内部图标视觉仍保持 `22×22px`），避免误触。

### 9.4 3D 轨道展台（`p16-3d.js`）三级优雅降级规范`【待落地】`
当前原型 `p16-3d.js` 直接加载 Three.js CDN 且未做 WebGL 失败回退，**线上生产落地必须实现三级降级**：
1. **Tier 1（完整体验）**：浏览器支持 WebGL 且 Three.js 加载成功 → 启用实时 360° 可拖拽 3D 模型、4 节点运镜与 X-Ray 透视。
2. **Tier 2（弱网 / CDN 超时 / 无 WebGL 回退）**：检测 `!window.WebGLRenderingContext`、上下文创建失败或模块加载超时（`>4s`）→ 自动隐藏 `<canvas>`，无感回退至高清静态影棚渲染图（或方案 A 热点透视图），同时保留底部 4 节点文案切换，保证核心转化不中断。
3. **Tier 3（省电 / 减弱动态模式）**：命中 `prefers-reduced-motion: reduce` 或低性能移动设备 → 默认关闭自动旋转并降低 `devicePixelRatio` 上限至 `1.5`。

---

## 10. Shopify 主题落地映射建议

| V1 首页模块 | 建议 Shopify Liquid Section | 商家后台（Theme Editor）可配置 Schema |
| --- | --- | --- |
| Sticky Header | `sections/header-group.liquid` | 透明首屏开关、主导航 Menu、Logo SVG、实时 Cart 数量绑定 |
| 01 Hero | `sections/hero-carousel.liquid` | 轮播块（PC/Mobile 双图、标题、副标题、双 CTA）、切换时长（默认 `6000ms`） |
| 02 Category Bar | `sections/category-tabs.liquid` | 双 Tab 数据源（Collection 列表、4:3 实景图与白底产品图字段） |
| 03 P16 Showcase | `sections/flagship-3d-showcase.liquid` | `.glb` 3D 模型 URL + 静态兜底图、系列条 Tab、4 个轨道卖点块 |
| 04–05 Goals & Moments | `sections/goals-grid.liquid` / `moments-carousel.liquid` | 房间 Tab 块与对应 Collection 跳转 |
| 06–07 Support & Awards | `sections/trust-badges.liquid` / `awards-marquee.liquid` | 6 项权益块（图标 SVG + 标题 + 弹窗政策说明）、跑马灯速度 |
| 08 Reviews | `sections/reviews-stream.liquid` | 对接 Judge.me / Loox / Yotpo 或 Metaobject 评价流 |
| 09–11 App / Future / Blog | `sections/app-banner.liquid` / `blog-carousel.liquid` | 绑定 Shopify 原生 Blog 文章与 Tag 筛选 |
| 12 Footer | `sections/footer-group.liquid` | Klaviyo / Shopify Customer 订阅表单、多列 Menu、自动读取店铺支付图标 |

---

## 11. 研发落地 Token 速查（CSS Variables）

```css
:root {
  /* Colors */
  --white: #ffffff;
  --black: #000000;
  --primary: #14c3ff;
  --primary-text: #0077a8; /* WCAG AA 浅底文字链推荐扩展色 */
  --gray-1: #f9f8f5;
  --gray-surface: #f6f6f6;
  --gray-3: #d9d9d6;
  --gray-5: #b1b3b3;
  --gray-6: #97999b;
  --gray-7: #5f646a;

  /* Typography */
  --font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --fs-700: clamp(32px, 2.5vw, 48px);
  --fs-600: clamp(28px, 2.0833vw, 40px);
  --fs-500: clamp(20px, 1.4583vw, 28px);
  --fs-400: clamp(18px, 1.25vw, 24px);
  --fs-300: clamp(14px, 0.9375vw, 18px);
  --fs-200: clamp(14px, 0.8333vw, 16px);
  --fs-100: clamp(13px, 0.7292vw, 14px);
  --fs-50: 12px;

  /* Layout & Spacing */
  --container-max: 1600px;
  --container-pad: clamp(32px, 8.3333vw, 160px);
  --section-pt: clamp(64px, calc(12.5vw - 80px), 160px);
  --section-gap: clamp(22px, 2.0833vw, 40px);
  --grid-gap: clamp(12px, 0.8333vw, 16px);

  /* Motion */
  --transition-fast: 0.2s ease;
  --transition-med: 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
```

---

## 附录：双轮源码审核与修订记录

本规范历经两轮独立源码核查并全部修订落地：

### 第一轮（本机 Claude Code CLI · `glm-5.3` 网关初审）
- **修复 7 项 P0 源码偏差**：修正 `#guidance` 背景色（`#F9F8F5`）与横向轮播形态、统一汉堡菜单原生 `44×44` 与渲染 `40×40` 口径、更正 `--gray-3` 职责、区分 Hero（`0.3`）与 Future（`0.45`）遮罩参数、拆分移动端 `:root` Token 与组件覆盖字号、如实标注 `#reviews` / `#guidance` Tab 行为、补正购物车原生尺寸 `22×22`。
- **补齐 13 项 P1 规范维度**：表单五态、`:focus-visible`、触控热区、文本截断、图片性能与占位色、3D 三级降级、移动端尺寸表、Shopify 映射等。

### 第二轮（Claude Opus 5.5 复审）
- **修复 4 项必须项**：
  1. §4.1 拆分 `--section-pt` / `--section-gap` 在 `390px` 下的 `:root` 实算下限（`64px` / `22px`）与组件覆盖值（`80px` / `24px`）；
  2. §6.1 修正购物车角标 `#14C3FF` + 白字（`2.04:1`）对比度冲突，明确生产改配黑字（`10.3:1`）或 `#0077A8` 底（`4.9:1`）；
  3. §2.2 修正 3D 影棚与系列条源码行号为 `styles.css:1603 / 1614 / 1658`；
  4. §6.6 修正弹窗与 Toast 无障碍现状（`role="dialog" aria-modal="true"` 及 `role="status" aria-live="polite"` 均已实现，仅缺 Focus Trap）。
- **修复 3 项重要问题与精度校对**：全文统一标注 `【已实现】` / `【待落地】` 区分原型现状与生产要求；补充移动端 `.goal-tag` `letter-spacing: 0` 例外；精确校对对比度数值（`2.04:1` / `10.3:1` / `4.9:1`）；明确 `1025px–1279px` 为 `clamp()` 下限锁定区间；如实更新审核署名。
- **代码侧 P2 待办提醒**（不影响文档，可后续单独清理）：移除 `styles.css` 中未使用的旧 `.icon-mobile` / `.icon-desktop` 死代码、将 `1023px` / `1024px` 断点统一为 `1024px`、替换卡片调试占位底色及为 `p16-3d.js` 补齐 WebGL 失败静态图回退。
