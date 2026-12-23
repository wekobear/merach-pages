# Campaigns 活动专题页模块

## 模块职责

按单个活动子目录归档 MERACH 独立站各类营销专题页、社媒打卡挑战页、互动排行榜模块及年度活动策划看板。

## 当前包含页面

| 子目录 | 说明 | 技术栈 / 入口 |
| --- | --- | --- |
| `new-year-challenge-2027/` | 2027 新年 21 天 Instagram 打卡挑战页（支持中英文切换、快拍模板与交帖流程） | 静态单文件 HTML（`index.html`） |
| `new-year-routine-quest-2027/` | 2027 新年运动习惯挑战（方案一三段打卡 `plan1.html`、方案二单视频投稿与人气榜 `index.html`，含 `leaderboard/` React 模块） | 静态 HTML/JS + Vite IIFE 组件包（`leaderboard/`） |
| `campaign-dashboard/` | 2027 年度营销活动策划看板演示版（全案 / 监测 / 复盘视图） | 静态单文件 HTML（`index.html`） |

## 设计规范底座引用方式

- 视觉与交互组件规范统一遵循 [`wekobear/merach-design-system`](https://github.com/wekobear/merach-design-system)。
- `new-year-routine-quest-2027/leaderboard/` 通过 `package.json` 直接固定依赖 `wekobear/merach-design-system`（GitHub tarball）并输出打包产物至 `../assets/ranking/gallery.js`（Shadow DOM 隔离样式）。
- 静态活动页（如 `new-year-challenge-2027/`）沿用 `../design-system/DESIGN_SYSTEM_SPEC.md` 及 `../design-system/src/index.css` 的明暗色设计 token。

## 本地预览与构建方式

### 2027 新年运动习惯挑战（推荐用内置本地服务）

```bash
cd campaigns/new-year-routine-quest-2027
node serve-three-clips.mjs --port 45127
# 访问 http://127.0.0.1:45127/#community（方案二）或 http://127.0.0.1:45127/plan1.html（方案一）
```

运行单元测试：

```bash
cd campaigns/new-year-routine-quest-2027
node --test tests/rpg-engine.test.cjs
```

修改 `leaderboard/` 源码后重新构建（会更新 `assets/ranking/gallery.js`）：

```bash
cd campaigns/new-year-routine-quest-2027/leaderboard
npm ci
npm run build
```

### 静态活动页（打卡挑战 / 活动看板）

```bash
cd campaigns
python3 -m http.server 8763 --bind 127.0.0.1
# 访问：
# - http://127.0.0.1:8763/new-year-challenge-2027/
# - http://127.0.0.1:8763/campaign-dashboard/
```

> **向后兼容说明**：
> - `new-year-routine-quest-2027/rpg-app.js` 中跳转到 `../new-year-challenge-2027/` 的相对链接因两者仍同级位于 `campaigns/`（以及 `gh-pages` 根目录）而保持有效。
> - `gh-pages` 发布路径继续保持为根目录下的 `new-year-challenge-2027/`、`new-year-routine-quest-2027/` 与 `campaign-dashboard/`，兼容已发布的在线 URL 与 `leaderboard/index.tsx` 中的 `pagesPath` 判定逻辑。
