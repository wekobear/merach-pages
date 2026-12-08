# MERACH 集合页原型 v3（划船机）

面向"每个类目只有 3–4 个产品"的集合页：不靠筛选器，靠**定位 + 推荐 + 对比**帮用户快速选定型号。

在线预览：https://wekobear.github.io/merach-pages/rowing-collection-v3/

## 打开

直接双击 `index.html`（单文件，无依赖，字体和图片从线上加载）。
要测 URL 参数或用截图工具，建议起个本地服务：

```bash
python3 -m http.server 8765 --bind 127.0.0.1    # 在本目录运行，然后访问 http://127.0.0.1:8765/index.html
```

## 演示控制（不属于页面设计）

左下角"原型演示"浮层：

| 控件 | 作用 |
| --- | --- |
| 展示模型数 3 / 4 / 5 / 12 | 模拟不同类目的产品数量。12 台时产品区默认折叠为 8 张 |
| 设计说明标注 | 在页面上显示 ①–⑩ 编号，面板里是对应的设计意图说明 |
| 恢复默认 | 清空需求标签、推荐结果、型号数 |

也可以用 URL 参数直接进入某个状态：

- `?models=3` / `4` / `5` / `12` — 型号数
- `?annos=1` — 打开设计说明标注
- `?quiz=1` — 打开问卷
- `?pick=r7aura&alt=q1s` — 直接呈现"已推荐"状态（主推荐 + 备选）

## 推荐逻辑（全站共用一套打分）

每个产品对每种需求有一个 0–3 的匹配度（`fit`）。需求标签和问卷都调用同一个 `MC.score(weights, budget)`：

1. 得分 = Σ（需求权重 × 匹配度），超预算的部分每 $50 扣 1 分
2. **预算是软约束**：超预算的型号必须比预算内最好的型号高出 2 分以上才会领跑，否则推荐预算内的，超预算的作为 "Also consider"
3. 确实没有预算内型号能满足核心需求时（例如唯一的水阻机型是 $458.99），会超预算推荐，并在结果页写明超了多少
4. 平分时依次看：权重最高的需求上谁更强 → 谁更便宜 → 谁评价更多；全部打平时推荐评价数最多的"最受欢迎"型号

`BUDGET_MARGIN`（第 2 条的 2 分）在 `00-head.html` 的 `score()` 里，可按业务口径调整。

## 目录

```
index.html          构建产物（交付物，请勿手改）
_src/parts/         源文件，每个模块一个文件，类名前缀互不冲突
  00-head.html      设计变量、产品数据（MC_DATA）、推荐引擎（MC）
  10-shell          页头、首屏、吸顶导航
  20-lineup         产品区（需求标签 + 产品卡）、问卷入口条
  30-quiz           三问问卷弹窗
  40-compare        对比表（只列差异 + 二选一结论）
  45-content        阻力类型科普、标配服务、FAQ、探索其他类目
  70-footer / 90-overlay   页脚、推荐条、演示控制、设计说明标注
_src/build.py       把 parts 拼成 index.html
_src/specs-live.json  从 merachfit.com 产品页核实的规格（含来源原文）
_src/tools/         截图工具
preview/            截图（本地生成，不入库）
```

改完 `_src/parts/` 后重新构建：

```bash
python3 _src/build.py
```

重新出截图（需要本机 Chrome 和上面的本地服务）：

```bash
node _src/tools/shots.mjs
```

## 发布到预览中心

`index.html` 是自包含的单文件（字体和图片用线上绝对地址），放到任何静态目录都能打开。更新流程：

1. 改 `_src/parts/`，运行 `python3 _src/build.py`
2. 把生成的 `index.html` 复制到 `gh-pages` 分支的 `rowing-collection-v3/index.html`，提交并推送

预览中心的卡片在 `portal/index.html`（发布到 `gh-pages` 时是根目录的 `index.html`）。

## 换到其他类目要改什么

布局不用动，只改数据（都在 `00-head.html` 的 `MC_DATA`，以及 `30-quiz.part` 的问题）：

- `needs`：这个类目的需求标签（如跑步机可能是：静音、坡度、缓震、折叠、屏幕）
- 每个产品的 `bestFor`、`bullets`、`tradeoff`、`alt`（不适合时推谁）、`fit` 匹配度
- `attrs`：对比表的属性和分组
- `verdicts`：两两对比时的"二选一"结论（没写的组合会退回到各自的定位文案）
- 问卷问题与选项权重（`30-quiz.part` 的 `QS`）
- 阻力类型科普（`45-content.part`）需要按类目重写，这一块是划船机专属的

## 上线前需要你们确认的内容

页面上带虚线下划线的值是占位数据，共 8 处：

| 型号 | 待确认项 |
| --- | --- |
| NovaRow R7 Aura | 收纳方式（现写"不可折叠"）、承重（现写 350 lb） |
| NovaRow R50 Pro | 承重（现写 350 lb） |
| CoreRow R300 | 承重（产品页 150 kg 与 350 lb 互相矛盾） |
| Q1S Interactive | 是否支持自动阻力、供电方式 |
| NovaRow RS3 | 是否支持自动阻力、供电方式 |

另外这些文案是我根据现网信息写的，建议逐条过一遍：

- 噪音等级（Near-silent / Low / Moderate）是定性描述，没有实测数据
- 每款的 "Keep in mind" 取舍说明
- 标配服务：1 年保修（可延保至 2 年）、30 天价保（"Find it for less on Amazon"）、30 天退货、HSA/FSA
- 评分和评价数、价格和划线价取自原型制作当天的现网数据，上线时应由后台实时输出
