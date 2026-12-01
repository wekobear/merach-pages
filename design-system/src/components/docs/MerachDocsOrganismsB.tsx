import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { Bike, Check, Dumbbell, Flame, Package, Zap } from 'lucide-react';
import { DocShell, Section, Preview, Field, Segmented } from '../MerachComponentDocs';
import {
  Avatar, Button, Calendar, Carousel, Comment, Descriptions, Tag, Timeline, Tree,
} from '@/components/merach-ui';
import type {
  MerachCalendarEvent, MerachCarouselItem, MerachDescriptionsLayout, MerachDescriptionsSize,
  MerachTimelineItem, MerachTimelineMode, MerachTreeNode,
} from '@/components/merach-ui';

/* ==========================================================================
 * Merach Organisms Docs (B) — Descriptions / Comment / Carousel / Timeline /
 * Tree / Calendar. Live demos use Merach Q1S hardware, orders and workouts.
 * ========================================================================== */

const YES_NO = [{ value: 'on', label: '开' }, { value: 'off', label: '关' }] as const;

/* ------------------------------ Descriptions ----------------------------- */

const Q1S_SPECS = [
  { key: 'resist', label: '阻力系统', value: <><span>磁阻 · 32 档电控</span><Tag size="sm" variant="soft" intent="brand" className="ml-2">电控</Tag></> },
  { key: 'wheel', label: '飞轮', value: '8kg 磁控飞轮' }, { key: 'rail', label: '轨道', value: '铝合金双轨 · 1.2m' },
  { key: 'load', label: '最大承重', value: '150kg' }, { key: 'power', label: '电源', value: '内置锂电池 · 续航 90 天' },
  { key: 'bt', label: '连接', value: '蓝牙 5.0 · Merach App' }, { key: 'size', label: '整机尺寸', value: '2146 × 540 × 690 mm', span: 2 },
  { key: 'box', label: '包装清单', value: '主机 ×1 · 安装工具包 · 说明书', span: 3 },
];

const DescriptionsDoc: React.FC = () => {
  const [layout, setLayout] = useState<MerachDescriptionsLayout>('horizontal');
  const [size, setSize] = useState<MerachDescriptionsSize>('md');
  const [bordered, setBordered] = useState<'on' | 'off'>('on');
  return (
    <DocShell
      intro="规格参数表：默认 2 列（可设 1/2/3 列），label 列使用带色调中性灰底，items 支持 span 跨列；用于商品详情硬件参数、订单摘要与设备信息面板。"
      evolution="对齐 AntD Descriptions 的 title / extra / items / column / bordered / layout / size API，收敛 columns 为 1–3，边框与 label 底色对齐官网 6px 圆角卡片。"
      api={[
        { name: 'items', type: 'MerachDescriptionItem[]', desc: '条目：{ key?, label, value, span? }，span 跨列数会被列数钳制' },
        { name: 'title / extra', type: 'ReactNode', desc: '头部标题与右侧操作区（如「编辑」「复制 SN」）' },
        { name: 'columns', type: '1 | 2 | 3', def: '2', desc: '每行列数' },
        { name: 'bordered', type: 'boolean', def: 'true', desc: '6px 外框 + 1px 单元分隔线 + 灰底 label 格' },
        { name: 'layout', type: '"horizontal" | "vertical"', def: '"horizontal"', desc: 'label 与 value 同行或上下堆叠' },
        { name: 'size', type: '"sm" | "md"', def: '"md"', desc: '单元格内边距与字号' },
        { name: 'className / style', type: 'string · CSSProperties', desc: 'MerachCommonProps，作用于最外层表格容器' },
      ]}
      code={`import { Descriptions, Button } from '@/components/merach-ui';

<Descriptions
  title="麦瑞克 Q1S 磁阻划船机 · 规格参数"
  extra={<Button variant="ghost" size="sm">复制 SN</Button>}
  columns={3}
  bordered
  items={[
    { key: 'resist', label: '阻力系统', value: '磁阻 · 32 档电控' },
    { key: 'rail', label: '轨道', value: '铝合金双轨 · 1.2m' },
    { key: 'size', label: '整机尺寸', value: '2146 × 540 × 690 mm', span: 2 },
  ]}
/>`}
    >
      <Section title="Q1S 硬件规格" note="同一组 items 在 layout / size / bordered 切换下保持对齐，数值列使用 tabular-nums。">
        <Field label="布局">
          <Segmented options={[{ value: 'horizontal', label: '水平' }, { value: 'vertical', label: '垂直' }]} value={layout} onChange={setLayout} />
        </Field>
        <Field label="尺寸">
          <Segmented options={[{ value: 'sm', label: '小' }, { value: 'md', label: '中' }]} value={size} onChange={setSize} />
        </Field>
        <Field label="边框">
          <Segmented options={[...YES_NO]} value={bordered} onChange={setBordered} />
        </Field>
        <Preview column>
          <Descriptions
            title="麦瑞克 Q1S 磁阻划船机 · 规格参数"
            extra={<Button variant="ghost" size="sm">复制 SN</Button>}
            items={Q1S_SPECS}
            columns={3}
            layout={layout}
            size={size}
            bordered={bordered === 'on'}
          />
        </Preview>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Comment ------------------------------- */

const CommentDoc: React.FC = () => {
  const [liked, setLiked] = useState(false);
  const [officialLiked, setOfficialLiked] = useState(false);
  const [replying, setReplying] = useState(false);
  return (
    <DocShell
      intro="商品评价 / 社区评论：作者行内置已购认证徽标与只读星级，底部为点赞 / 回复操作区；children 作为嵌套回复渲染在左侧竖线之后，适合「买家评价 + 官方回复」的电商场景。"
      evolution="对齐 AntD Comment 的 author / avatar / datetime / content / actions / children API，内置 Rate 只读星级、badge 认证徽标与 liked 点赞态，减少业务侧拼装。"
      api={[
        { name: 'author', type: 'ReactNode', desc: '作者名，必填' },
        { name: 'avatar', type: 'ReactNode', desc: '图片 URL（经 Avatar 渲染）或自定义节点' },
        { name: 'datetime', type: 'ReactNode', desc: '时间文案，自动 tabular-nums' },
        { name: 'content', type: 'ReactNode', desc: '评论正文' },
        { name: 'rating', type: 'number', desc: '只读星级 0–5，支持半星' },
        { name: 'badge', type: 'ReactNode', desc: '认证标签，如「已购认证」「官方」' },
        { name: 'likes / liked / onLike', type: 'number · boolean · () => void', desc: '点赞数、当前点赞态与点击回调；仅传 likes 时为静态展示' },
        { name: 'onReply', type: '() => void', desc: '传入后渲染「回复」按钮' },
        { name: 'actions', type: 'ReactNode', desc: '追加在点赞 / 回复之后的自定义操作节点' },
        { name: 'children', type: 'ReactNode', desc: '嵌套回复，缩进于左侧竖线之后' },
      ]}
      code={`import { Avatar, Comment } from '@/components/merach-ui';

<Comment
  avatar={<Avatar name="跑者小陆" />}
  author="跑者小陆"
  badge="已购认证"
  datetime="2026-11-18"
  rating={4.5}
  content="32 档阻力日常够用，划起来很顺滑，App 课程同步率高。"
  likes={128}
  liked={liked}
  onLike={() => setLiked(!liked)}
>
  <Comment
    avatar={<Avatar name="麦瑞克官方" />}
    author="麦瑞克官方"
    badge="官方"
    datetime="2026-11-19"
    content="感谢支持！App 内「设备 → 固件」可升级到 v1.4.2。"
  />
</Comment>`}
    >
      <Section title="买家评价 + 官方回复" note="点赞为受控示例，点击切换 liked 态。">
        <Preview column>
          <Comment
            avatar={<Avatar name="跑者小陆" />}
            author="跑者小陆"
            badge="已购认证"
            datetime="2026-11-18"
            rating={4.5}
            content="32 档阻力日常够用，划起来很顺滑，App 课程同步率高。轨道有点长，小户型量好尺寸再入。"
            likes={128 + (liked ? 1 : 0)}
            liked={liked}
            onLike={() => setLiked(!liked)}
            onReply={() => setReplying(true)}
            actions={replying ? <Tag size="sm" variant="soft" intent="brand">回复框已展开</Tag> : <Button variant="ghost" size="sm" onClick={() => setReplying(true)}>查看设备</Button>}
          >
            <Comment
              avatar={<Avatar name="麦瑞克官方" />}
              author="麦瑞克官方"
              badge="官方"
              datetime="2026-11-19"
              content="感谢支持！App 内「设备 → 固件」可升级到 v1.4.2，新增桨频区间提醒；轨道长度 2.1m，建议预留 2.6m 使用空间。"
              likes={36 + (officialLiked ? 1 : 0)}
              liked={officialLiked}
              onLike={() => setOfficialLiked(!officialLiked)}
            />
          </Comment>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Carousel ------------------------------ */

interface SlideProps { tone: 'dark' | 'brand'; eyebrow: string; title: string; desc: string; icon: ReactNode }

const Slide: React.FC<SlideProps> = ({ tone, eyebrow, title, desc, icon }) => (
  <div
    className={`flex h-full w-full flex-col justify-center gap-3 px-16 py-8 sm:px-[72px] ${tone === 'dark' ? 'bg-[#040507] text-white' : 'bg-[#14C3FF] text-[#040507]'}`}
    style={{ backgroundImage: tone === 'dark' ? 'radial-gradient(60% 80% at 80% 20%, rgba(20,195,255,0.22), transparent)' : undefined }}
  >
    <span className="flex items-center gap-2 text-[12px] font-medium tracking-[0.12em] uppercase opacity-80">{icon}{eyebrow}</span>
    <strong className="text-[28px] font-semibold leading-tight tracking-[-0.02em]">{title}</strong>
    <span className="max-w-[42ch] text-[13.5px] leading-relaxed opacity-80">{desc}</span>
  </div>
);

const HERO_SLIDES: MerachCarouselItem[] = [
  { key: 'q1s', content: <Slide tone="dark" eyebrow="MR-Q1S" title="磁阻划船机 Q1S" desc="32 档电控阻力，一台机器练到全身 85% 肌群。" icon={<Dumbbell size={14} aria-hidden />} />, caption: '新品首发 · 12 期免息' },
  { key: 'run', content: <Slide tone="brand" eyebrow="MERACH RUN" title="蜗牛 X 全折叠跑步机" desc="折叠后仅 0.18㎡，跑带自动润滑。" icon={<Bike size={14} aria-hidden />} />, caption: '折叠收纳 · 免安装' },
  { key: 'hiit', content: <Slide tone="dark" eyebrow="HIIT COURSE" title="21 天燃脂训练营" desc="App 同步桨频与心率，课程表自动排期。" icon={<Flame size={14} aria-hidden />} />, caption: 'App 会员 · 每日直播课' },
];

const CarouselDoc: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState<'off' | 'slow' | 'fast'>('slow');
  const [dots, setDots] = useState<'on' | 'off'>('on');
  return (
    <DocShell
      intro="首页主视觉轮播：CSS transform 切换，cubic-bezier(0.22,1,0.36,1) ease-out；支持自动播放（悬停 / 聚焦暂停）、循环、键盘 ←/→ 与圆点导航。幻灯片内容为纯节点，无外部图片依赖。"
      evolution="对齐 AntD Carousel 的 autoplay / dots / arrows / infinite / beforeChange API，重命名为 showDots / showArrows / loop / onChange，并加入 aspectRatio 舞台比例与 ariaLabel。"
      api={[
        { name: 'items', type: 'MerachCarouselItem[]', desc: '幻灯片：{ key, content, caption? }，caption 为底部渐变遮罩上的说明' },
        { name: 'activeIndex / defaultIndex', type: 'number', def: '0', desc: '受控 / 非受控当前索引' },
        { name: 'onChange', type: '(index: number) => void', desc: '切换后触发（点击、键盘、自动播放）' },
        { name: 'autoplay', type: 'boolean | number', def: 'false', desc: 'true 每 4000ms；数字为自定义间隔；悬停或聚焦时暂停' },
        { name: 'showArrows / showDots', type: 'boolean', def: 'true', desc: '左右圆形箭头与底部圆点导航' },
        { name: 'aspectRatio', type: 'string', desc: '舞台 CSS aspect-ratio，如 "16/9"' },
        { name: 'loop', type: 'boolean', def: 'true', desc: '到达两端时是否循环' },
        { name: 'ariaLabel', type: 'string', def: '"轮播"', desc: '舞台 aria-label' },
      ]}
      code={`import { Carousel } from '@/components/merach-ui';
import type { MerachCarouselItem } from '@/components/merach-ui';

const dark = 'flex h-full flex-col justify-center px-16 py-8';
const slides: MerachCarouselItem[] = [
  {
    key: 'q1s',
    content: (
      <div className={dark + ' bg-[#040507] text-white'}>
        <strong className="text-[28px]">磁阻划船机 Q1S</strong>
        <span className="opacity-80">32 档电控阻力，练到全身 85% 肌群。</span>
      </div>
    ),
    caption: '新品首发 · 12 期免息',
  },
  { key: 'run', content: <div className={dark + ' bg-[#14C3FF] text-[#040507]'}><strong className="text-[28px]">蜗牛 X 全折叠跑步机</strong></div> },
];

<Carousel items={slides} aspectRatio="21/9" autoplay showDots />`}
    >
      <Section title="Merach 首页 Hero" note="暗夜黑 #040507 与星河蓝 #14C3FF 卡片交替，对应官网主视觉规范。">
        <Field label="自动播放">
          <Segmented options={[{ value: 'off', label: '关' }, { value: 'slow', label: '4s' }, { value: 'fast', label: '2s' }]} value={autoplay} onChange={setAutoplay} />
        </Field>
        <Field label="圆点">
          <Segmented options={[...YES_NO]} value={dots} onChange={setDots} />
        </Field>
        <Preview column>
          <Carousel
            items={HERO_SLIDES}
            aspectRatio="21/9"
            activeIndex={index}
            onChange={setIndex}
            autoplay={autoplay === 'off' ? false : autoplay === 'fast' ? 2000 : 4000}
            showDots={dots === 'on'}
            ariaLabel="Merach 首页主视觉"
          />
          <Tag variant="soft" intent="brand" className="self-start font-mono text-[11.5px]">index: {index}</Tag>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Timeline ------------------------------ */

const ORDER_FLOW: MerachTimelineItem[] = [
  { key: 'paid', title: '订单支付成功', description: '微信支付 ¥3,299 · 订单号 2026112601', timestamp: '11-26 10:24', tone: 'success' },
  { key: 'out', title: '仓库已出库', description: '杭州仓 · 顺丰陆运 SF1388...', timestamp: '11-26 18:40', tone: 'brand', icon: <Package size={12} aria-hidden /> },
  { key: 'transit', title: '运输中', description: '已到达杭州转运中心', timestamp: '11-27 08:12' },
  { key: 'deliver', title: '派送中', description: '快递员 138****6620 · 预计今日 18:00 前送达', timestamp: '11-28 09:05' },
  { key: 'signed', title: '已签收', description: '本人签收 · 请检查外包装', timestamp: '11-28 16:42', tone: 'success', icon: <Check size={12} aria-hidden /> },
];

const FIRMWARE_FLOW: MerachTimelineItem[] = [
  { key: 'release', title: 'v1.4.2 发布', description: '新增桨频区间提醒 · 优化蓝牙重连', timestamp: '11-20 14:00', tone: 'brand', icon: <Zap size={12} aria-hidden /> },
  { key: 'push', title: 'Q1S 收到推送', description: 'App → 设备 → 固件更新', timestamp: '11-22 07:31' },
  { key: 'install', title: '安装中', description: '预计 3 分钟，请勿断开电源', timestamp: '11-22 07:33', tone: 'warning' },
  { key: 'done', title: '升级成功', description: '当前版本 v1.4.2', timestamp: '11-22 07:36', tone: 'success', icon: <Check size={12} aria-hidden /> },
];

const TimelineDoc: React.FC = () => {
  const [dataset, setDataset] = useState<'order' | 'firmware'>('order');
  const [mode, setMode] = useState<MerachTimelineMode>('left');
  const [pending, setPending] = useState<'on' | 'off'>('off');
  return (
    <DocShell
      intro="垂直事件流：语义色节点（品牌 / 成功 / 警告 / 错误）内嵌非颜色图形，保证 tone 不单靠色相传达；时间戳使用 tabular-nums 对齐，支持 pending 脉冲进行中节点。"
      evolution="对齐 AntD Timeline 的 items / mode / pending API，收敛 mode 为 left / alternate，tone 色值取自 Merach 功率绿 / 燃脂橙 / 错误红 / 星河蓝。"
      api={[
        { name: 'items', type: 'MerachTimelineItem[]', desc: '节点：{ key?, title, description?, timestamp?, tone?, icon? }' },
        { name: 'mode', type: '"left" | "alternate"', def: '"left"', desc: '内容靠左或左右交替' },
        { name: 'pending', type: 'boolean', desc: '在末尾追加带脉冲圆点的「进行中」节点' },
        { name: 'className / style', type: 'string · CSSProperties', desc: 'MerachCommonProps' },
      ]}
      code={`import { Timeline } from '@/components/merach-ui';
import type { MerachTimelineItem } from '@/components/merach-ui';

const items: MerachTimelineItem[] = [
  { key: 'paid', title: '订单支付成功', description: '微信支付 ¥3,299', timestamp: '11-26 10:24', tone: 'success' },
  { key: 'out', title: '仓库已出库', description: '杭州仓 · 顺丰陆运', timestamp: '11-26 18:40', tone: 'brand' },
  { key: 'transit', title: '运输中', timestamp: '11-27 08:12' },
];

<Timeline items={items} mode="left" pending />`}
    >
      <Section title="订单物流 / 固件升级" note="两套业务数据共用一套节点语义：success 成功、brand 品牌、warning 提醒、default 进行中。">
        <Field label="数据">
          <Segmented options={[{ value: 'order', label: '订单物流' }, { value: 'firmware', label: '固件升级' }]} value={dataset} onChange={setDataset} />
        </Field>
        <Field label="模式">
          <Segmented options={[{ value: 'left', label: '靠左' }, { value: 'alternate', label: '交替' }]} value={mode} onChange={setMode} />
        </Field>
        <Field label="进行中">
          <Segmented options={[...YES_NO]} value={pending} onChange={setPending} />
        </Field>
        <Preview column>
          <Timeline items={dataset === 'order' ? ORDER_FLOW : FIRMWARE_FLOW} mode={mode} pending={pending === 'on'} />
        </Preview>
      </Section>
    </DocShell>
  );
};

/* ----------------------------------- Tree -------------------------------- */

const EQUIPMENT_TREE: MerachTreeNode[] = [
  { key: 'cardio', title: '有氧设备', children: [
    { key: 'q1s', title: 'Q1S 磁阻划船机' }, { key: 'snail-x', title: '蜗牛 X 跑步机' }, { key: 'c510', title: 'C510 椭圆机' },
  ] },
  { key: 'strength', title: '力量训练', children: [
    { key: 'dumbbell', title: '可调哑铃 2–24kg' }, { key: 'rack', title: 'Power Rack 深蹲架', disabled: true },
  ] },
  { key: 'acc', title: '配件', children: [{ key: 'hr', title: '心率带 Pro', disabled: true }] },
];

const COURSE_TREE: MerachTreeNode[] = [
  { key: 'rowing', title: '划船课程', children: [{ key: 'r15', title: '15 分钟划船燃脂入门' }, { key: 'r40', title: '40 分钟耐力进阶' }] },
  { key: 'hiit', title: 'HIIT 训练营', children: [{ key: 'h21', title: '21 天燃脂训练营' }, { key: 'h14', title: '14 天核心唤醒' }] },
  { key: 'recover', title: '恢复拉伸', children: [{ key: 'yoga', title: '睡前 10 分钟拉伸' }] },
];

const TreeDoc: React.FC = () => {
  const [dataset, setDataset] = useState<'equipment' | 'course'>('equipment');
  const [checked, setChecked] = useState<string[]>(['q1s']);
  const [selected, setSelected] = useState<string[]>([]);
  const [line, setLine] = useState<'on' | 'off'>('on');
  const nodes = dataset === 'equipment' ? EQUIPMENT_TREE : COURSE_TREE;
  const switchDataset = (next: 'equipment' | 'course') => { setDataset(next); setChecked([]); setSelected([]); };
  return (
    <DocShell
      intro="层级树：完整 tree / treeitem ARIA 语义与漫游 tabindex，←/→/↑/↓ 键盘展开收起；checkable 时父子级联勾选，半选用 indeterminate 横杠表示。用于设备分组、课程分类与权限分配。"
      evolution="对齐 AntD Tree 的 treeData / checkable / checkedKeys / onCheck / showLine API，数据字段收敛为 nodes / title，半选状态由组件内部推导。"
      api={[
        { name: 'nodes', type: 'MerachTreeNode[]', desc: '节点：{ key, title, icon?, disabled?, children? }' },
        { name: 'selectedKeys / defaultSelectedKeys', type: 'string[]', def: '[]', desc: '受控 / 非受控选中节点' },
        { name: 'onSelect', type: '(keys: string[], node: MerachTreeNode) => void', desc: '点击节点行时触发' },
        { name: 'checkable', type: 'boolean', desc: '显示复选框并启用父子级联' },
        { name: 'checkedKeys / defaultCheckedKeys', type: 'string[]', def: '[]', desc: '受控 / 非受控勾选节点' },
        { name: 'onCheck', type: '(keys: string[], info: MerachTreeCheckInfo) => void', desc: '勾选变化回调，info 含当前节点与勾选态' },
        { name: 'expandedKeys / defaultExpandedKeys / defaultExpandAll', type: 'string[] · string[] · boolean', def: '[] · [] · false', desc: '展开控制' },
        { name: 'onExpand', type: '(keys: string[]) => void', desc: '展开 / 收起回调' },
        { name: 'showLine / ariaLabel', type: 'boolean · string', desc: '引导线与叶片圆点；无障碍标签' },
      ]}
      code={`import { Tree } from '@/components/merach-ui';
import type { MerachTreeNode } from '@/components/merach-ui';
import { useState } from 'react';

const nodes: MerachTreeNode[] = [
  { key: 'cardio', title: '有氧设备', children: [{ key: 'q1s', title: 'Q1S 磁阻划船机' }, { key: 'snail-x', title: '蜗牛 X 跑步机' }] },
  { key: 'acc', title: '配件', children: [{ key: 'hr', title: '心率带 Pro', disabled: true }] },
];

export function EquipmentTree() {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <Tree
      nodes={nodes}
      checkable
      showLine
      defaultExpandAll
      checkedKeys={checked}
      onCheck={(keys) => setChecked(keys)}
    />
  );
}`}
    >
      <Section title="我的设备 / 课程分类" note="勾选父级自动勾选全部子级；禁用节点不可勾选。">
        <Field label="数据">
          <Segmented options={[{ value: 'equipment', label: '设备' }, { value: 'course', label: '课程' }]} value={dataset} onChange={switchDataset} />
        </Field>
        <Field label="引导线">
          <Segmented options={[...YES_NO]} value={line} onChange={setLine} />
        </Field>
        <Preview column>
          <Tree
            key={dataset}
            nodes={nodes}
            checkable
            showLine={line === 'on'}
            defaultExpandAll
            defaultCheckedKeys={dataset === 'equipment' ? ['q1s'] : []}
            checkedKeys={checked}
            onCheck={setChecked}
            selectedKeys={selected}
            onSelect={setSelected}
          />
          <div className="flex flex-wrap gap-2">
            <Tag variant="soft" intent="brand">已勾选 {checked.length}</Tag>
            <Tag variant="outline">{selected.length ? nodes.find((n) => n.key === selected[0])?.title ?? selected[0] : '未选中'}</Tag>
          </div>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Calendar ------------------------------ */

const pad2 = (n: number) => String(n).padStart(2, '0');
const now = new Date();
const MONTH = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
const TODAY = `${MONTH}-${pad2(now.getDate())}`;
const WORKOUT_EVENTS: MerachCalendarEvent[] = [
  { date: `${MONTH}-03`, title: '划船 40min', tone: 'brand' },
  { date: `${MONTH}-08`, title: 'HIIT 21min', tone: 'warning' },
  { date: `${MONTH}-12`, title: '划船 30min', tone: 'brand' },
  { date: `${MONTH}-16`, title: '拉伸 10min', tone: 'success' },
  { date: `${MONTH}-21`, title: '跑步 5km', tone: 'success' },
  { date: `${MONTH}-24`, title: '划船 45min', tone: 'brand' },
  { date: `${MONTH}-27`, title: '休息日', tone: 'danger' },
];

const CalendarDoc: React.FC = () => {
  const [value, setValue] = useState(TODAY);
  const [compact, setCompact] = useState<'on' | 'off'>('off');
  const [month, setMonth] = useState(MONTH);
  const picked = WORKOUT_EVENTS.find((e) => e.date === value);
  return (
    <DocShell
      intro="月历：训练打卡与课程排期，events 按 YYYY-MM-DD 映射到日期格，支持最多 2 个事件胶囊（超出折叠为 +N）与 compact 圆点模式；切换月份触发 onMonthChange 便于按月拉取数据。"
      evolution="对齐 AntD Calendar 的 value / defaultValue / onChange / onPanelChange API，重命名 onMonthChange，并以 events 数据驱动替代 cellRender 自定义渲染。"
      api={[
        { name: 'value / defaultValue', type: 'string', desc: '选中日期，YYYY-MM-DD 格式；受控 / 非受控' },
        { name: 'onChange', type: '(date: string) => void', desc: '点击日期格时触发' },
        { name: 'events', type: 'MerachCalendarEvent[]', def: '[]', desc: '事件：{ date: "YYYY-MM-DD", title, tone?: brand | success | warning | danger }' },
        { name: 'compact', type: 'boolean', def: 'false', desc: '紧凑单元格，用圆点代替事件胶囊' },
        { name: 'onMonthChange', type: '(month: string) => void', desc: '切换年 / 月后触发，参数 YYYY-MM' },
        { name: 'ariaLabel', type: 'string', desc: '月历网格无障碍标签' },
      ]}
      code={`import { Calendar } from '@/components/merach-ui';
import type { MerachCalendarEvent } from '@/components/merach-ui';
import { useState } from 'react';

const events: MerachCalendarEvent[] = [
  { date: '2026-11-03', title: '划船 40min', tone: 'brand' },
  { date: '2026-11-08', title: 'HIIT 21min', tone: 'warning' },
];

export function WorkoutCalendar() {
  const [value, setValue] = useState('2026-11-16');
  return (
    <Calendar
      value={value}
      onChange={setValue}
      events={events}
      onMonthChange={(month) => console.log(month)}
    />
  );
}`}
    >
      <Section title="训练打卡" note="品牌蓝 = 划船课程，燃脂橙 = HIIT，功率绿 = 完成，错误红 = 休息 / 缺卡。">
        <Field label="紧凑">
          <Segmented options={[...YES_NO]} value={compact} onChange={setCompact} />
        </Field>
        <Preview column>
          <Calendar value={value} onChange={setValue} events={WORKOUT_EVENTS} compact={compact === 'on'} onMonthChange={setMonth} />
          <div className="flex flex-wrap gap-2">
            <Tag variant="soft" intent="brand" className="font-mono text-[11.5px]">{value}</Tag>
            <Tag variant="outline">{picked ? picked.title : '当日无训练计划'}</Tag>
            <Tag variant="outline" className="font-mono text-[11.5px]">month: {month}</Tag>
          </div>
        </Preview>
      </Section>
    </DocShell>
  );
};

export const DOCS_ORGANISMS_B: Record<'descriptions' | 'comment' | 'carousel' | 'timeline' | 'tree' | 'calendar', React.FC> = {
  descriptions: DescriptionsDoc,
  comment: CommentDoc,
  carousel: CarouselDoc,
  timeline: TimelineDoc,
  tree: TreeDoc,
  calendar: CalendarDoc,
};
