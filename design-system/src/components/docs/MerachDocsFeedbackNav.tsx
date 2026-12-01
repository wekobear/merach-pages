import React, { useCallback, useRef, useState } from 'react';
import { Flame, Trash2 } from 'lucide-react';
import { DocShell, Field, Preview, Section, Segmented } from '../MerachComponentDocs';
import type { ApiRow } from '../MerachComponentDocs';
import { Anchor, Button, Message, MessageList, Notification, Popover, Popconfirm, Result } from '@/components/merach-ui';
import type { MerachAnchorItem, MerachMessageIntent, MerachMessageItem, MerachNotificationIntent, MerachNotificationPlacement } from '@/components/merach-ui';
import type { MerachPopoverPlacement, MerachPopoverTrigger, MerachResultStatus } from '@/components/merach-ui';

/* ==========================================================================
 * Merach Docs — Feedback & Navigation
 * Anchor / Message / Notification / Popover / Popconfirm / Result
 * ========================================================================== */

const apiRows = (rows: ApiRow[]): ApiRow[] => rows;
const noop = (): void => undefined;
const PLACEMENT_OPTIONS = [{ value: 'top', label: '上' }, { value: 'right', label: '右' }, { value: 'bottom', label: '下' }, { value: 'left', label: '左' }] as const;

const ANCHOR_ITEMS: MerachAnchorItem[] = [
  { key: 'overview', href: '#m-anchor-overview', title: '产品概览' },
  { key: 'specs', href: '#m-anchor-specs', title: '规格参数', children: [
    { key: 'specs-motor', href: '#m-anchor-motor', title: '电机与阻力' },
    { key: 'specs-size', href: '#m-anchor-size', title: '尺寸与重量' },
  ] },
  { key: 'review', href: '#m-anchor-review', title: '用户评价' },
];

const ANCHOR_SECTIONS = [
  { id: 'm-anchor-overview', title: '产品概览', body: 'Merach Magotan 家用磁阻划船机：16 档电磁控阻力、双轨静音滑道，折叠后占地仅 0.3㎡。' },
  { id: 'm-anchor-specs', title: '规格参数', body: '以下参数基于 Magotan Pro 2026 款实测，数据来自 Merach 实验室 25℃ 环境。' },
  { id: 'm-anchor-motor', title: '电机与阻力', body: '电磁控阻力 0–16 档，精度 ±1 档；额定功率 45W，待机功耗 < 0.5W。' },
  { id: 'm-anchor-size', title: '尺寸与重量', body: '展开 1710 × 520 × 640mm，折叠 980 × 520 × 1420mm；净重 29.5kg，带滚轮可单人移动。' },
  { id: 'm-anchor-review', title: '用户评价', body: '京东自营 4.9 分（12,380 条）；高频好评集中在静音表现与 App 课程联动。' },
];

const AnchorDoc: React.FC = () => {
  const [active, setActive] = useState('overview');
  const [offset, setOffset] = useState<'16' | '72' | '120'>('16');

  return (
    <DocShell
      intro="Anchor 侧边章节导航：1px 中性轨道 + 2px 压边高亮标记，用于商品详情、帮助中心等长页面的章节跳转。支持二级嵌套、受控激活项，并通过 offsetTop 为吸顶导航预留滚动间距。"
      evolution="沿用 AntD Anchor 的 items / activeKey / offsetTop 模型；视觉收口至官网：轨道 1px 中性灰、激活标记 2px 纯黑（暗色 #14C3FF）、13px / 行高 5；滚动同步用 rAF 节流，点击平滑滚动期间锁定高亮避免抖动。"
      api={apiRows([
        { name: 'items', type: 'MerachAnchorItem[]', def: '—', desc: '导航树；key 唯一，href 以 # 开头时滚动到对应 id 并参与滚动监听，否则按普通链接跳转；children 渲染为二级缩进' },
        { name: 'title', type: 'ReactNode', def: '—', desc: '渲染在轨道上方的可选标题' },
        { name: 'activeKey / defaultActiveKey', type: 'string', def: '—', desc: '受控 / 非受控的当前激活 key' },
        { name: 'onChange', type: '(key: string) => void', def: '—', desc: '点击或页面滚动导致激活项变化时触发' },
        { name: 'offsetTop', type: 'number', def: '16', desc: '点击跳转时在目标区块上方预留的间距（px），用于避开吸顶导航' },
        { name: 'className / style', type: 'MerachCommonProps', def: '—', desc: '作用于最外层 <nav>' },
      ])}
      code={`import { useState } from 'react';
import { Anchor, type MerachAnchorItem } from '@/components/merach-ui';

const items: MerachAnchorItem[] = [
  { key: 'overview', href: '#overview', title: '产品概览' },
  { key: 'specs', href: '#specs', title: '规格参数', children: [{ key: 'motor', href: '#motor', title: '电机与阻力' }] },
];

// 吸顶导航高 56px 时预留 72px；点击平滑滚动，滚动页面自动高亮
const [active, setActive] = useState('overview');
<Anchor items={items} title="目录" activeKey={active} onChange={setActive} offsetTop={72} className="sticky top-4 self-start" />
<Anchor items={items} defaultActiveKey="specs" /> // 非受控：仅指定默认激活项`}
    >
      <Section title="侧边章节导航" note="点击目录平滑滚动整页，滚动时高亮自动跟随；目录在桌面端吸顶。调整 offsetTop 观察滚动停留位置。">
        <Field label="offsetTop">
          <Segmented options={[{ value: '16', label: '16px' }, { value: '72', label: '72px' }, { value: '120', label: '120px' }]} value={offset} onChange={setOffset} />
          <span className="text-[12px] text-[var(--muted)]">当前激活：{ANCHOR_ITEMS.find((i) => i.key === active)?.title ?? active}</span>
        </Field>
        <div className="mt-4 grid gap-6 md:grid-cols-[176px_1fr]">
          <Anchor items={ANCHOR_ITEMS} title="目录" activeKey={active} onChange={setActive} offsetTop={Number(offset)} className="self-start md:sticky md:top-4" />
          <div className="space-y-6">
            {ANCHOR_SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="hero-surface min-h-[112px] rounded-[6px] border border-[var(--merach-gray-3)]/70 p-4">
                <h4 className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--foreground)]">{s.title}</h4>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{s.body}</p>
              </section>
            ))}
          </div>
        </div>
      </Section>
    </DocShell>
  );
};

const MESSAGE_TEXT: Record<MerachMessageIntent, string> = {
  info: '固件 v2.3.1 更新说明已发布', success: '训练计划已同步到 Merach App', warning: '阻力偏高，建议下调至 8 档',
  danger: '设备连接失败，请检查蓝牙', loading: '正在同步训练记录…',
};

const MessageDoc: React.FC = () => {
  const [intent, setIntent] = useState<MerachMessageIntent>('success');
  const [duration, setDuration] = useState('3000');
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [items, setItems] = useState<MerachMessageItem[]>([]);
  const seq = useRef(0);

  const show = () => { setTick((t) => t + 1); setOpen(true); };
  const pushBatch = useCallback(() => {
    setOpen(false);
    setItems((prev) => [...prev.slice(-2), ...(['info', 'success', 'warning'] as MerachMessageIntent[]).map((i) => ({ id: `m-msg-${++seq.current}`, intent: i, content: MESSAGE_TEXT[i] }))]);
  }, []);

  return (
    <DocShell
      intro="Message 全局消息：官网首页同款 200px 黑色胶囊（暗色反白），顶部居中弹出，用于操作结果的轻量反馈。单条使用 Message，多条并发使用 MessageList 堆叠，每条独立计时，悬停或聚焦时暂停。"
      evolution="对照 AntD message.success() 命令式 API，改为受控 open / onClose 以兼容 React 19 并便于测试；intent 对应 NutUI Toast 的 type 并新增 loading 旋转态；duration 0 表示不自动关闭。"
      api={apiRows([
        { name: 'open', type: 'boolean', def: '—', desc: '受控显示；关闭时直接卸载胶囊' },
        { name: 'onClose', type: '() => void', def: '—', desc: '计时结束或点击关闭按钮时触发' },
        { name: 'intent', type: `'info' | 'success' | 'warning' | 'danger' | 'loading'`, def: `'info'`, desc: '意图图标与颜色；warning / danger 以 role=alert 播报' },
        { name: 'content', type: 'ReactNode', def: '—', desc: '消息正文，13.5px 字重 500，最大宽度 460px' },
        { name: 'duration', type: 'number', def: `'3000'`, desc: '自动关闭毫秒数，0 禁用计时；悬停或内部聚焦时暂停' },
        { name: 'MessageList · items', type: 'MerachMessageItem[]', def: '—', desc: '堆叠渲染 { id, content, intent?, duration? }，每条独立计时' },
        { name: 'MessageList · onDismiss', type: '(id: string) => void', def: '—', desc: '某条消息被关闭时回传 id，由调用方移除' },
      ])}
      code={`import { useState } from 'react';
import { Button, Message, MessageList, type MerachMessageItem } from '@/components/merach-ui';

const [open, setOpen] = useState(false);
const [items, setItems] = useState<MerachMessageItem[]>([]); // 单条用 open，多条用 items

<Button onClick={() => setOpen(true)}>保存训练计划</Button>
<Message open={open} onClose={() => setOpen(false)} intent="success" content="训练计划已同步到 Merach App" />

// duration=0 不自动关闭；多条堆叠时每条独立计时
<Message open={open} onClose={() => setOpen(false)} intent="loading" duration={0} content="正在同步…" />
<MessageList items={items} onDismiss={(id) => setItems((list) => list.filter((i) => i.id !== id))} />`}
    >
      <Section title="单条消息" note="消息渲染在视口顶部居中（fixed），不占用预览区空间。">
        <Field label="intent"><Segmented options={[{ value: 'info', label: '信息' }, { value: 'success', label: '成功' }, { value: 'warning', label: '警告' }, { value: 'danger', label: '错误' }, { value: 'loading', label: '加载中' }]} value={intent} onChange={setIntent} /></Field>
        <Field label="duration"><Segmented options={[{ value: '0', label: '不自动关闭' }, { value: '3000', label: '3s' }, { value: '6000', label: '6s' }]} value={duration} onChange={setDuration} /></Field>
        <Preview>
          <Button variant="primary" onClick={show}>显示消息</Button>
        </Preview>
        <Message key={tick} open={open} onClose={() => setOpen(false)} intent={intent} duration={Number(duration)} content={MESSAGE_TEXT[intent]} />
      </Section>
      <Section title="多条堆叠" note="每次追加 3 条不同意图的消息，最多保留 5 条；悬停任一条可暂停其计时。">
        <Preview>
          <Button variant="outline" onClick={pushBatch}>叠加 3 条消息</Button>
          {items.length > 0 && <Button variant="ghost" onClick={() => setItems([])}>全部清除</Button>}
        </Preview>
        <MessageList items={items} onDismiss={(id) => setItems((prev) => prev.filter((i) => i.id !== id))} />
      </Section>
    </DocShell>
  );
};

const NOTIFICATION_COPY: Record<MerachNotificationIntent, { title: string; description: string }> = {
  info: { title: '固件更新可用', description: 'Magotan Pro 新固件 v2.3.1 修复了心率带断连问题，建议空闲时升级。' },
  success: { title: '订单已发货', description: '订单 MR-20261130-0837 已由顺丰揽收，预计 11 月 2 日送达。' },
  warning: { title: '阻力校准提醒', description: '检测到左右阻力偏差 > 2 档，请在设置中重新校准电磁控模块。' },
  danger: { title: '同步失败', description: '云端训练记录写入失败 3 次，请检查网络后重试，本地数据未丢失。' },
};

const NotificationDoc: React.FC = () => {
  const [intent, setIntent] = useState<MerachNotificationIntent>('success');
  const [placement, setPlacement] = useState<MerachNotificationPlacement>('top-right');
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const copy = NOTIFICATION_COPY[intent];
  const show = () => { setTick((t) => t + 1); setOpen(true); };

  return (
    <DocShell
      intro="Notification 浮动通知卡片：6px 面板圆角、overlay 表面与模态级投影，四角定位，用于比 Message 更重的系统级反馈。支持标题、描述、操作区、自动关闭与 inline 内联预览。"
      evolution="对齐 AntD Notification 的 placement / message / description / btn / duration；文案槽改名为 title / description / action，新增 inline 静态渲染；意图色采用 WCAG AA 文字配对（如 success #066A50 / 暗色 #08D994）。"
      api={apiRows([
        { name: 'open / onClose', type: 'boolean / () => void', def: '—', desc: '受控显示；Esc、关闭按钮或计时结束时触发 onClose' },
        { name: 'intent', type: `'info' | 'success' | 'warning' | 'danger'`, def: `'info'`, desc: '图标与意图色；warning / danger 以 role=alert 播报' },
        { name: 'placement', type: `'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'`, def: `'top-right'`, desc: '视口四角定位，距边 20px，各自带方向性入场动效' },
        { name: 'title / description', type: 'ReactNode', def: '—', desc: '加粗标题与 13px 描述行' },
        { name: 'action', type: 'ReactNode', def: '—', desc: '描述下方的操作区，通常放 Merach Button' },
        { name: 'closeable', type: 'boolean', def: `'true'`, desc: '是否显示右上角关闭按钮' },
        { name: 'duration', type: 'number', def: `'4500'`, desc: '自动关闭毫秒数，0 禁用；悬停或聚焦时暂停' },
        { name: 'inline', type: 'boolean', def: `'false'`, desc: '内联静态渲染，忽略 open / placement / duration' },
      ])}
      code={`import { useState } from 'react';
import { Button, Notification } from '@/components/merach-ui';

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>查看物流</Button>
<Notification open={open} onClose={() => setOpen(false)} intent="success" placement="top-right" title="订单已发货"
  description="订单 MR-20261130-0837 已由顺丰揽收。" action={<Button size="sm" variant="outline">查看物流</Button>} />

// 内联静态预览（设置页 / 表单顶部），不计时、不定位
<Notification inline open={false} intent="warning" title="阻力校准提醒" description="左右阻力偏差 > 2 档。" onClose={() => {}} />`}
    >
      <Section title="浮动通知" note="通知渲染在视口对应角落（fixed），4.5s 后自动关闭；按 Esc 或点击关闭按钮可提前关闭，悬停时暂停计时。">
        <Field label="intent"><Segmented options={[{ value: 'info', label: '信息' }, { value: 'success', label: '成功' }, { value: 'warning', label: '警告' }, { value: 'danger', label: '错误' }]} value={intent} onChange={setIntent} /></Field>
        <Field label="placement"><Segmented options={[{ value: 'top-right', label: '右上' }, { value: 'top-left', label: '左上' }, { value: 'bottom-right', label: '右下' }, { value: 'bottom-left', label: '左下' }]} value={placement} onChange={setPlacement} /></Field>
        <Preview><Button variant="primary" onClick={show}>打开通知</Button></Preview>
        <Notification
          key={tick} open={open} onClose={() => setOpen(false)} intent={intent} placement={placement} title={copy.title} description={copy.description}
          action={<><Button size="sm" variant="primary" onClick={() => setOpen(false)}>查看详情</Button><Button size="sm" variant="ghost" onClick={() => setOpen(false)}>稍后处理</Button></>}
        />
      </Section>
      <Section title="内联预览" note="inline 模式忽略定位与计时，适合在设置页或表单顶部作为持久提示。">
        <Preview column className="!items-stretch">
          {(Object.keys(NOTIFICATION_COPY) as MerachNotificationIntent[]).map((i) => (
            <Notification key={i} inline open={false} intent={i} closeable={false} onClose={noop} title={NOTIFICATION_COPY[i].title} description={NOTIFICATION_COPY[i].description} />
          ))}
        </Preview>
      </Section>
    </DocShell>
  );
};

const PopoverDoc: React.FC = () => {
  const [trigger, setTrigger] = useState<MerachPopoverTrigger>('click');
  const [placement, setPlacement] = useState<MerachPopoverPlacement>('top');
  const [open, setOpen] = useState(false);

  return (
    <DocShell
      intro="Popover 气泡卡：点击或悬停触发、锚定在触发元素旁的 6px 浮层卡片，可承载标题、富文本与可交互控件。自动翻转与视口夹取，Esc / 点击外部 / 焦点离开时关闭，并为触发元素注入 aria-haspopup / aria-expanded。"
      evolution="沿用 AntD Popover 的 title / content / placement / trigger，补充 open / onOpenChange 受控协议；trigger 仅保留 click / hover（focus 交给 click 的焦点管理），间距固定 8px，hover 延迟 120ms 关闭避免抖动。"
      api={apiRows([
        { name: 'title / content', type: 'ReactNode', def: '—', desc: '加粗标题与 13px 正文，正文可放按钮、链接等控件' },
        { name: 'placement', type: `'top' | 'bottom' | 'left' | 'right'`, def: `'top'`, desc: '首选方向；视口空间不足时翻转到对侧并夹取在视口内' },
        { name: 'trigger', type: `'click' | 'hover'`, def: `'click'`, desc: 'click 打开后焦点移入卡片；hover 在指针离开 120ms 后关闭' },
        { name: 'open / defaultOpen', type: 'boolean', def: `'false'`, desc: '受控 / 非受控显示' },
        { name: 'onOpenChange', type: '(open: boolean) => void', def: '—', desc: '触发、Esc、点击外部、焦点离开时请求变更' },
        { name: 'children', type: 'ReactNode', def: '—', desc: '触发元素，注入 id / aria-haspopup / aria-expanded / aria-controls' },
        { name: 'className / style', type: 'string / CSSProperties', def: '—', desc: '作用于内联触发器包裹层' },
        { name: 'panelClassName', type: 'string', def: '—', desc: '浮层卡片额外类名，例如限制宽度' },
      ])}
      code={`import { Button, Popover } from '@/components/merach-ui';

// 点击触发：内容可交互，Esc / 点击外部关闭
<Popover title="阻力调节说明" placement="top" content={
  <div className="space-y-2"><p>建议新手从 4–6 档开始，每 2 周递增 2 档。</p><Button size="sm" variant="outline">查看教程</Button></div>
}>
  <Button variant="outline">阻力档位</Button>
</Popover>

// 悬停提示：指针离开 120ms 后关闭
<Popover trigger="hover" placement="right" content="顺丰包邮，48 小时内发货。">
  <Button variant="ghost" size="sm">配送说明</Button>
</Popover>`}
    >
      <Section title="实时调试" note="trigger=hover 时指针移入即打开、离开 120ms 后关闭（触屏回退为点击）；靠近视口边缘时自动翻转。">
        <Field label="trigger"><Segmented options={[{ value: 'click', label: '点击' }, { value: 'hover', label: '悬停' }]} value={trigger} onChange={setTrigger} /></Field>
        <Field label="placement"><Segmented options={[...PLACEMENT_OPTIONS]} value={placement} onChange={setPlacement} /></Field>
        <Preview className="!min-h-[160px] justify-center">
          <Popover
            trigger={trigger} placement={placement} open={open} onOpenChange={setOpen} title="阻力调节说明"
            content={
              <div className="space-y-2.5">
                <p>Magotan 划船机提供 16 档电磁控阻力，建议新手从 4–6 档开始，每 2 周递增 2 档。</p>
                <Button size="sm" variant="outline" icon={<Flame className="h-3.5 w-3.5" />}>查看阻力教程</Button>
              </div>
            }
          >
            <Button variant="outline" icon={<Flame className="h-4 w-4" />}>阻力档位</Button>
          </Popover>
        </Preview>
      </Section>
    </DocShell>
  );
};

const PopconfirmDoc: React.FC = () => {
  const [placement, setPlacement] = useState<MerachPopoverPlacement>('top');
  const [log, setLog] = useState('尚未操作');

  return (
    <DocShell
      intro="Popconfirm 轻量确认气泡：基于 Popover 构建的 260px 卡片，包含信息 / 警告图标、标题、描述与取消 / 确认按钮。用于删除、解绑、提交等需要二次确认的操作，确认后自动关闭并把焦点交还触发按钮。"
      evolution="对齐 AntD Popconfirm 的 title / description / okText / cancelText，按钮文案改为 confirmText / cancelText；danger 同时切换图标色与确认按钮为 danger 变体（#D32F2F）；disabled 时不响应触发并标记 aria-disabled。"
      api={apiRows([
        { name: 'title', type: 'ReactNode', def: `'确认执行此操作？'`, desc: '加粗主标题' },
        { name: 'description', type: 'ReactNode', def: '—', desc: '标题下的 13px 说明行，建议说明操作后果' },
        { name: 'confirmText / cancelText', type: 'ReactNode', def: `'确认' / '取消'`, desc: '两个按钮的文案' },
        { name: 'danger', type: 'boolean', def: `'false'`, desc: '图标切为警告色，确认按钮使用 danger 变体' },
        { name: 'placement', type: `'top' | 'bottom' | 'left' | 'right'`, def: `'top'`, desc: '首选方向，空间不足时自动翻转' },
        { name: 'onConfirm / onCancel', type: '() => void', def: '—', desc: '点击确认 / 取消后触发，随后卡片关闭' },
        { name: 'open / onOpenChange', type: 'boolean / (open: boolean) => void', def: '—', desc: '受控显示与变更请求' },
        { name: 'disabled', type: 'boolean', def: `'false'`, desc: '禁用触发并隐藏卡片' },
        { name: 'children', type: 'ReactNode', def: '—', desc: '触发元素，通常为 Merach Button' },
      ])}
      code={`import { useState } from 'react';
import { Button, Popconfirm } from '@/components/merach-ui';

const [log, setLog] = useState('');

// 普通确认：默认标题「确认执行此操作？」
<Popconfirm onConfirm={() => setLog('已删除')} onCancel={() => setLog('已取消')}>
  <Button variant="outline">删除记录</Button>
</Popconfirm>

// 危险操作：danger 切换图标与确认按钮色，description 说明后果；disabled 时不响应触发
<Popconfirm danger title="解除设备绑定？" description="解绑后历史训练数据仍保留在云端。" confirmText="解绑" onConfirm={() => setLog('已解绑')}>
  <Button variant="danger">解除绑定</Button>
</Popconfirm>`}
    >
      <Section title="实时调试" note="确认或取消后，下方状态行会记录最近一次操作。">
        <Field label="placement"><Segmented options={[...PLACEMENT_OPTIONS]} value={placement} onChange={setPlacement} /></Field>
        <Preview>
          <Popconfirm placement={placement} onConfirm={() => setLog('已确认：删除训练记录')} onCancel={() => setLog('已取消：删除训练记录')}>
            <Button variant="outline" icon={<Trash2 className="h-4 w-4" />}>删除记录</Button>
          </Popconfirm>
          <Popconfirm placement={placement} danger title="解除设备绑定？" description="解绑后历史训练数据仍保留在云端，可重新配对恢复。" confirmText="解绑"
            onConfirm={() => setLog('已确认：解除设备绑定')} onCancel={() => setLog('已取消：解除设备绑定')}>
            <Button variant="danger">解除绑定</Button>
          </Popconfirm>
          <Popconfirm disabled><Button variant="secondary" disabled>清除数据</Button></Popconfirm>
        </Preview>
        <p role="status" className="mt-3 text-[12.5px] text-[var(--muted)]">最近操作：{log}</p>
      </Section>
    </DocShell>
  );
};

const RESULT_COPY: Record<MerachResultStatus, { title: string; subtitle: string }> = {
  success: { title: '订单支付成功', subtitle: '我们已收到付款，预计 2 个工作日内发货，物流信息将同步至 Merach App。' },
  error: { title: '支付未能完成', subtitle: '银行卡余额不足或已超出单笔限额，请更换支付方式后重试。' },
  warning: { title: '固件升级已暂停', subtitle: '检测到设备电量低于 20%，请连接电源适配器后继续升级。' },
  info: { title: '训练数据同步中', subtitle: '正在从 Magotan 划船机拉取最近 30 天的训练记录，请保持蓝牙连接。' },
  '404': { title: '页面不存在', subtitle: '你访问的页面可能已被移动或删除，返回首页继续浏览。' },
};

const ResultDoc: React.FC = () => {
  const [status, setStatus] = useState<MerachResultStatus>('success');
  const copy = RESULT_COPY[status];

  return (
    <DocShell
      intro="Result 结果页：用于支付结果、同步状态、系统异常与 404 等整页反馈。64px 圆形图标徽章使用 12% 着色底 + WCAG AA 文字色，标题 20px / -0.02em 字距，副标题限制在 420px 行宽（约 45–75 字符），下方可挂载操作按钮与详情摘要卡片。"
      evolution="沿用 AntD Result 的 status / title / subtitle / extra 结构，状态精简为 success / error / warning / info / 404；图标色对齐 Merach 语义色板，children 作为详情摘要槽渲染在 6px 暖灰表面内。"
      api={apiRows([
        { name: 'status', type: `'success' | 'error' | 'warning' | 'info' | '404'`, def: `'info'`, desc: '决定图标与徽章配色；图标以 role=img 播报状态' },
        { name: 'title', type: 'ReactNode', def: '—', desc: '20px 加粗主标题' },
        { name: 'subtitle', type: 'ReactNode', def: '—', desc: '副标题，最大宽度 420px' },
        { name: 'extra', type: 'ReactNode', def: '—', desc: '操作区，通常放 Merach Button，自动换行居中' },
        { name: 'children', type: 'ReactNode', def: '—', desc: '详情摘要，渲染在最大 480px 的 6px 圆角表面内' },
        { name: 'className / style', type: 'MerachCommonProps', def: '—', desc: '作用于最外层容器' },
      ])}
      code={`import { Button, Result } from '@/components/merach-ui';

<Result
  status="success" title="订单支付成功" subtitle="预计 2 个工作日内发货，物流信息将同步至 Merach App。"
  extra={<><Button variant="primary">查看订单</Button><Button variant="secondary">返回首页</Button></>}
>
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5"><dt className="text-[var(--muted)]">订单号</dt><dd>MR-20261130-0837</dd></dl>
</Result>

// 404 页面：仅保留返回入口
<Result status="404" title="页面不存在" subtitle="返回首页继续浏览。" extra={<Button variant="primary">返回首页</Button>} />`}
    >
      <Section title="实时调试" note="切换 status 观察图标、徽章配色与操作区的变化。">
        <Field label="status"><Segmented options={[{ value: 'success', label: '成功' }, { value: 'error', label: '失败' }, { value: 'warning', label: '警告' }, { value: 'info', label: '提示' }, { value: '404', label: '404' }]} value={status} onChange={setStatus} /></Field>
        <Preview column className="!items-stretch">
          <Result
            status={status} title={copy.title} subtitle={copy.subtitle}
            extra={status === '404' ? <Button variant="primary">返回首页</Button> : status === 'error'
              ? <><Button variant="primary">重新支付</Button><Button variant="secondary">联系客服</Button></>
              : <><Button variant="primary">查看详情</Button><Button variant="secondary">返回首页</Button></>}
          >
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
              <dt className="text-[var(--muted)]">订单号</dt><dd className="m-0">MR-20261130-0837</dd>
              <dt className="text-[var(--muted)]">支付方式</dt><dd className="m-0">微信支付 · ¥2,499.00</dd>
              <dt className="text-[var(--muted)]">创建时间</dt><dd className="m-0">2026-11-30 14:08</dd>
            </dl>
          </Result>
        </Preview>
      </Section>
    </DocShell>
  );
};

export const DOCS_FEEDBACK_NAV: Record<'anchor' | 'message' | 'notification' | 'popover' | 'popconfirm' | 'result', React.FC> = {
  anchor: AnchorDoc,
  message: MessageDoc,
  notification: NotificationDoc,
  popover: PopoverDoc,
  popconfirm: PopconfirmDoc,
  result: ResultDoc,
};
