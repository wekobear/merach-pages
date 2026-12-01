import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { Bike, Dumbbell, Flame, HeartPulse, Home, Play, ShoppingBag, ShoppingCart, Weight, Zap } from 'lucide-react';
import { DocShell, Section, Preview, Field, Segmented } from '../MerachComponentDocs';
import type { ApiRow } from '../MerachComponentDocs';
import {
  Button, Form, FormItem, Input, List, Menu, PageHeader, Price, Radio, RadioGroup, Select, Switch, Table, Tag, Transfer,
} from '@/components/merach-ui';
import type {
  MerachFormLayout, MerachFormRule, MerachIntent, MerachListItem, MerachMenuItem, MerachMenuMode, MerachSelectOption,
  MerachTableColumn, MerachTransferItem,
} from '@/components/merach-ui';

/* ==========================================================================
 * Merach Organisms Docs A — Menu / PageHeader / Form / Transfer / Table / List.
 * Live demos use Merach equipment, course and store data.
 * ========================================================================== */

const Value: React.FC<{ text: string }> = ({ text }) => (
  <Tag variant="soft" intent="brand" className="font-mono text-[11.5px]">{text}</Tag>
);

/** Column-oriented playground shared by every organism doc. */
const Demo: React.FC<{ title: string; note: string; children: ReactNode }> = ({ title, note, children }) => (
  <Section title={title} note={note}><Preview column>{children}</Preview></Section>
);

/* --------------------------------- Menu ---------------------------------- */

const SHOP_MENU: MerachMenuItem[] = [
  { key: 'home', label: '首页', icon: <Home size={16} /> },
  { key: 'cardio', label: '有氧训练', icon: <HeartPulse size={16} />, children: [
    { key: 'treadmill', label: '跑步机' }, { key: 'rower', label: '划船机' }, { key: 'bike', label: '动感单车' },
  ] },
  { key: 'strength', label: '力量训练', icon: <Dumbbell size={16} />, children: [
    { key: 'kettlebell', label: '壶铃' }, { key: 'dumbbell', label: '哑铃' }, { key: 'rack', label: '深蹲架', disabled: true },
  ] },
  { key: 'course', label: '课程', icon: <Play size={16} />, badge: '新' },
  { key: 'store', label: '商城', icon: <ShoppingBag size={16} />, badge: 3 },
  { key: 'support', label: '售后服务', disabled: true },
];

const MenuDoc: React.FC = () => {
  const [mode, setMode] = useState<MerachMenuMode>('vertical');
  const [tone, setTone] = useState<'light' | 'dark'>('light');
  const [rail, setRail] = useState<'full' | 'collapsed'>('full');
  const [picked, setPicked] = useState('home');
  const vertical = mode === 'vertical';
  return (
    <DocShell
      intro="官网导航：垂直菜单选中项为 4px 实心黑块（#111111 暗色表面反白 21:1），水平菜单改为底部 3px 指示条；子菜单垂直内联展开、水平浮层弹出，支持 badge / disabled / 折叠为图标栏。"
      evolution="对齐 AntD Menu 的 items / mode / selectedKey / openKeys / onSelect API，展开状态走 useControllableState 受控双轨，暗色表面独立为 dark 属性承接官网 Midnight 区块。"
      api={[
        { name: 'items', type: 'MerachMenuItem[]', desc: '导航项：key / label / icon / badge / disabled / children' },
        { name: 'mode', type: '"vertical" | "horizontal"', def: '"vertical"', desc: '垂直侧栏或水平顶栏；水平子菜单为浮层' },
        { name: 'selectedKey / defaultSelectedKey', type: 'string', desc: '受控 / 非受控选中项 key' },
        { name: 'onSelect', type: '(key: string, item: MerachMenuItem) => void', desc: '点击叶子节点时触发' },
        { name: 'openKeys / defaultOpenKeys / onOpenChange', type: 'string[] · string[] · (keys: string[]) => void', def: '[]', desc: '展开的子菜单 key 集合与变更回调' },
        { name: 'collapsed', type: 'boolean', def: 'false', desc: '仅垂直模式：折叠为 56px 图标栏，title 兜底提示' },
        { name: 'dark', type: 'boolean', def: 'false', desc: '#111111 深色表面，选中态反白' },
      ] satisfies ApiRow[]}
      code={`import { Menu } from '@/components/merach-ui';
import { Home, ShoppingBag } from 'lucide-react';

<Menu
  mode="vertical" dark defaultSelectedKey="home"
  onSelect={(key) => console.log(key)}
  items={[
    { key: 'home', label: '首页', icon: <Home size={16} /> },
    { key: 'cardio', label: '有氧训练', children: [{ key: 'rower', label: '划船机' }] },
    { key: 'store', label: '商城', icon: <ShoppingBag size={16} />, badge: 3 },
  ]}
/>`}
    >
      <Demo title="商城导航" note="切换方向、色调与侧栏折叠；点击菜单项后回显选中 key。">
        <Field label="方向"><Segmented<MerachMenuMode> options={[{ value: 'vertical', label: '垂直' }, { value: 'horizontal', label: '水平' }]} value={mode} onChange={(v) => setMode(v)} /></Field>
        <Field label="色调"><Segmented options={[{ value: 'light', label: '浅色' }, { value: 'dark', label: '#111111' }]} value={tone} onChange={(v) => setTone(v)} /></Field>
        <Field label="侧栏"><Segmented options={[{ value: 'full', label: '展开' }, { value: 'collapsed', label: '图标栏' }]} value={rail} onChange={(v) => setRail(v)} /></Field>
        <Field label="当前"><Value text={picked} /></Field>
        <div className="flex min-h-[112px] items-start rounded-[6px] bg-[var(--background)]">
          <Menu
            items={SHOP_MENU} mode={mode} dark={tone === 'dark'} collapsed={vertical && rail === 'collapsed'}
            defaultSelectedKey="home" onSelect={(key) => setPicked(key)}
            className={vertical ? 'w-full max-w-[260px]' : 'px-3 py-1'}
          />
        </div>
      </Demo>
    </DocShell>
  );
};

/* ------------------------------- PageHeader ------------------------------ */

const PageHeaderDoc: React.FC = () => {
  const [bordered, setBordered] = useState<'on' | 'off'>('on');
  const [last, setLast] = useState('—');
  return (
    <DocShell
      intro="结构化页头：面包屑 → 返回箭头（4px）→ 标题 + 标签 + 副标题（≤65ch 行宽）→ 右侧操作区；children 与 footer 分别承载价格销量和服务承诺，适合商品、订单与设备详情页。"
      evolution="对齐 AntD PageHeader 的 title / subtitle / breadcrumb / tags / extra / footer 插槽，返回箭头与按钮统一 4px 圆角，标题 24px / -0.02em 字距对齐官网 H1。"
      api={[
        { name: 'title', type: 'ReactNode', desc: '页面标题，渲染为 h1' },
        { name: 'subtitle', type: 'ReactNode', desc: '标题下一行描述，行宽上限 65ch' },
        { name: 'onBack / backLabel', type: '() => void · string', def: '— · "Back"', desc: '显示 4px 返回按钮并为其提供无障碍名称' },
        { name: 'breadcrumb', type: 'MerachBreadcrumbItem[]', desc: '标题上方的路径导航' },
        { name: 'tags', type: 'ReactNode', desc: '标题右侧内联标签（如 <Tag>）' },
        { name: 'extra', type: 'ReactNode', desc: '尾对齐的操作区' },
        { name: 'footer', type: 'ReactNode', desc: '分隔线下的整行内容' },
        { name: 'children', type: 'ReactNode', desc: '标题行与 footer 之间的内容（价格、Tabs、统计）' },
        { name: 'bordered', type: 'boolean', def: 'true', desc: '底部 1px 分隔线' },
      ] satisfies ApiRow[]}
      code={`import { PageHeader, Button, Price, Tag } from '@/components/merach-ui';

<PageHeader
  backLabel="返回划船机列表"
  onBack={() => history.back()}
  breadcrumb={[{ label: '首页' }, { label: '有氧训练' }, { label: '划船机' }, { label: '麦瑞克 Q1S' }]}
  title="麦瑞克 Q1S 磁阻划船机"
  tags={<><Tag variant="solid" intent="danger">限时直降</Tag><Tag variant="soft">32 档磁阻</Tag></>}
  subtitle="自发电磁阻，桨频联动 16 档；折叠后仅占 0.3㎡，30 天无理由退换。"
  extra={<><Button variant="outline">加入购物车</Button><Button>立即购买</Button></>}
  footer={<span>顺丰包邮 · 整机 3 年质保 · 30 天无理由退换</span>}
>
  <Price price={1899} originalPrice={2499} size="lg" tone="promo" />
</PageHeader>`}
    >
      <Demo title="Q1S 商品详情页头" note="返回按钮与操作区回调在此回显；children 放价格与销量，footer 放服务承诺。">
        <Field label="底部分隔"><Segmented options={[{ value: 'on', label: '显示' }, { value: 'off', label: '隐藏' }]} value={bordered} onChange={(v) => setBordered(v)} /></Field>
        <Field label="回调"><Value text={last} /></Field>
        <PageHeader
          bordered={bordered === 'on'}
          backLabel="返回划船机列表"
          onBack={() => setLast('onBack → /cardio/rower')}
          breadcrumb={[{ label: '首页' }, { label: '有氧训练' }, { label: '划船机' }, { label: '麦瑞克 Q1S' }]}
          title="麦瑞克 Q1S 磁阻划船机"
          tags={<><Tag variant="solid" intent="danger">限时直降</Tag><Tag variant="soft" intent="brand">32 档磁阻</Tag></>}
          subtitle="自发电磁阻，桨频联动 16 档；折叠后仅占 0.3㎡，适合 4㎡ 以上家庭空间。下单 24 小时内发货，支持 30 天无理由退换。"
          extra={<>
            <Button variant="outline" icon={<ShoppingCart size={15} />} onClick={() => setLast('已加入购物车')}>加入购物车</Button>
            <Button onClick={() => setLast('跳转结算页')}>立即购买</Button>
          </>}
          footer={<span className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-[var(--muted)]"><span>顺丰包邮</span><span>整机 3 年质保</span><span>30 天无理由退换</span></span>}
        >
          <span className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <Price price={1899} originalPrice={2499} size="lg" tone="promo" />
            <span className="text-[13px] text-[var(--muted)] tabular-nums">已售 12,806 台 · 好评率 98.6%</span>
          </span>
        </PageHeader>
      </Demo>
    </DocShell>
  );
};

/* ---------------------------------- Form --------------------------------- */

const MODELS: MerachSelectOption[] = [
  { value: 'Q1S', label: 'Q1S 磁阻划船机', description: 'MR-980' },
  { value: 'P16', label: 'P16 折叠跑步机', description: 'MR-880' },
  { value: 'S9', label: 'S9 磁控动感单车', description: 'MR-660' },
];
const NICKNAME_RULES: MerachFormRule[] = [
  { required: true, message: '请填写设备昵称' }, { minLength: 2, maxLength: 20, message: '昵称长度需在 2–20 个字符之间' },
];
const MODEL_RULES: MerachFormRule[] = [{ required: true, message: '请选择设备型号' }];
const SN_RULES: MerachFormRule[] = [
  { required: true, message: '请输入序列号' },
  { pattern: /^[A-Z0-9]{12}$/, message: '序列号为 12 位大写字母或数字，见机身底部标签' },
];

const FormDoc: React.FC = () => {
  const [layout, setLayout] = useState<MerachFormLayout>('vertical');
  const [result, setResult] = useState('提交后在此显示校验结果');
  return (
    <DocShell
      intro="上下文驱动的表单：值与校验状态集中在 <Form>，<FormItem> 通过 render prop 把 id / value / onChange / aria-* 绑定到任意控件；失焦即时校验，错误文案 #B71C1C（暗色 #FF6B66）满足 WCAG AA。"
      evolution="对齐 AntD Form 的 initialValues / rules / onSubmit / layout / labelWidth 语义，rules 精简为 required / minLength / maxLength / pattern / validator，无需 Form.useForm。"
      api={[
        { name: 'initialValues', type: 'MerachFormValues', desc: '非受控值仓的初始值' },
        { name: 'onSubmit', type: '(values: MerachFormValues) => void', desc: '全部规则通过后触发' },
        { name: 'onValidationFail', type: '(errors: MerachFormErrors, values: MerachFormValues) => void', desc: '校验阻塞提交时触发，errors 为 字段 → 文案' },
        { name: 'onValuesChange', type: '(values: MerachFormValues, name: string) => void', desc: '任意字段变化' },
        { name: 'layout / labelWidth', type: '"vertical" | "horizontal" · number', def: '"vertical" · 96', desc: '标签布局与水平标签列宽（px）' },
        { name: 'disabled', type: 'boolean', def: 'false', desc: '通过 fieldset 禁用全部控件' },
        { name: 'FormItem: name / label / rules', type: 'string · ReactNode · MerachFormRule[]', desc: '字段名、标签与规则；rules 含 required: true 时显示星号' },
        { name: 'FormItem: children', type: 'ReactNode | (field: MerachFormField) => ReactNode', desc: '控件节点，或接收绑定对象的 render prop' },
        { name: 'FormItem: helperText / error', type: 'ReactNode · string | false', desc: '帮助文案；受控错误文案，false 可隐藏校验错误' },
      ] satisfies ApiRow[]}
      code={`import { Form, FormItem, Input, Button } from '@/components/merach-ui';

<Form initialValues={{ sn: '' }} onSubmit={(values) => console.log(values)}>
  <FormItem name="sn" label="序列号" rules={[{ required: true, message: '请输入序列号' }]}>
    {(field) => (
      <Input
        id={field.id}
        value={String(field.value ?? '')}
        onChange={field.onChange}
        onBlur={field.onBlur}
        status={field.invalid ? 'error' : 'default'}
        aria-invalid={field.invalid}
        aria-describedby={field['aria-describedby']}
      />
    )}
  </FormItem>
  <Button type="submit">提交</Button>
</Form>`}
    >
      <Demo title="设备注册" note="留空提交触发必填校验；序列号需为 12 位大写字母 / 数字，失焦即时反馈。">
        <Field label="布局"><Segmented<MerachFormLayout> options={[{ value: 'vertical', label: '上下' }, { value: 'horizontal', label: '左右' }]} value={layout} onChange={(v) => setLayout(v)} /></Field>
        <Form
          layout={layout} labelWidth={88} className="max-w-[520px]"
          initialValues={{ nickname: '', model: '', sn: '', channel: 'official', autoUpdate: true }}
          onSubmit={(v) => setResult(`注册成功：${String(v.nickname)} · ${String(v.model)} · ${String(v.sn)}`)}
          onValidationFail={(errors) => setResult(`未通过 ${Object.keys(errors).length} 项 — ${Object.values(errors)[0] ?? ''}`)}
        >
          <FormItem name="nickname" label="设备昵称" rules={NICKNAME_RULES}>
            {(field) => (
              <Input id={field.id} name={field.name} value={String(field.value ?? '')} onChange={field.onChange} onBlur={field.onBlur}
                status={field.invalid ? 'error' : 'default'} placeholder="如：客厅划船机" maxLength={20} showCount
                aria-invalid={field.invalid} aria-describedby={field['aria-describedby']} />
            )}
          </FormItem>
          <FormItem name="model" label="设备型号" rules={MODEL_RULES}>
            {(field) => (
              <Select options={MODELS} value={String(field.value ?? '')} onChange={(v) => field.onChange(v)}
                placeholder="请选择型号" clearable status={field.invalid ? 'error' : 'default'} />
            )}
          </FormItem>
          <FormItem name="sn" label="序列号" rules={SN_RULES} helperText="位于机身底部标签，格式如 MR980A1B2C3D">
            {(field) => (
              <Input id={field.id} name={field.name} value={String(field.value ?? '')} onChange={(v) => field.onChange(v.toUpperCase())}
                onBlur={field.onBlur} status={field.invalid ? 'error' : 'default'} placeholder="12 位大写字母 / 数字"
                aria-invalid={field.invalid} aria-describedby={field['aria-describedby']} />
            )}
          </FormItem>
          <FormItem name="channel" label="购买渠道">
            {(field) => (
              <RadioGroup value={String(field.value ?? '')} onChange={(v) => field.onChange(v)} variant="pill">
                <Radio value="official">官方商城</Radio><Radio value="jd">京东</Radio><Radio value="tmall">天猫</Radio>
              </RadioGroup>
            )}
          </FormItem>
          <FormItem name="autoUpdate" label="固件更新">
            {(field) => (
              <Switch id={field.id} checked={Boolean(field.value)} onChange={field.onChange} label="自动更新固件"
                description="夜间空闲时段静默下载，不打断训练" />
            )}
          </FormItem>
          <div className={layout === 'horizontal' ? 'col-start-2 justify-self-start' : undefined}>
            <Button type="submit" icon={<Zap size={15} />}>注册设备</Button>
          </div>
        </Form>
        <p role="status" className="m-0 text-[12.5px] text-[var(--muted)]">{result}</p>
      </Demo>
    </DocShell>
  );
};

/* -------------------------------- Transfer ------------------------------- */

const COURSES: MerachTransferItem[] = [
  { key: 'hiit20', label: 'HIIT 燃脂 20 分钟', description: 'Q1S · 中高强度' },
  { key: 'row30', label: '划船耐力 30 分钟', description: 'Q1S · 稳态 · 阻力 12 档' },
  { key: 'strength15', label: '上肢力量 15 分钟', description: '哑铃 · 12 动作 × 3 组' },
  { key: 'core10', label: '核心激活 10 分钟', description: '垫上 · 零器械' },
  { key: 'bike25', label: '单车冲刺 25 分钟', description: 'S9 · 间歇 8 × 30 秒' },
  { key: 'run40', label: '有氧慢跑 40 分钟', description: 'P16 · 坡度 2%' },
  { key: 'stretch15', label: '拉伸恢复 15 分钟', description: '全身 · 低强度', disabled: true },
];

const TransferDoc: React.FC = () => {
  const [search, setSearch] = useState<'on' | 'off'>('on');
  const [target, setTarget] = useState<string[]>(['hiit20', 'row30', 'core10']);
  const chosen = COURSES.filter((c) => target.includes(c.key)).map((c) => c.label).join(' · ');
  return (
    <DocShell
      intro="双栏穿梭选择器：6px 面板 + 4px 复选框与移动按钮，两侧各自带搜索与全选；右侧栏完全由 targetKeys 派生，适合课程包编排、权限分配、商品关联等场景。"
      evolution="对齐 AntD Transfer 的 dataSource / targetKeys / onChange / titles / searchable API，精简为勾选 + 中间移动按钮，搜索按 label / description 模糊匹配。"
      api={[
        { name: 'dataSource', type: 'MerachTransferItem[]', def: '[]', desc: '完整选项集：key / label / description / disabled' },
        { name: 'targetKeys / defaultTargetKeys', type: 'string[]', def: '[]', desc: '受控 / 非受控的右侧栏 key 集合' },
        { name: 'onChange', type: '(nextTargetKeys: string[]) => void', desc: '选项在两侧移动后触发' },
        { name: 'titles', type: '[string, string]', def: '["待选列表", "已选列表"]', desc: '左右面板标题' },
        { name: 'searchable', type: 'boolean', def: 'true', desc: '面板头部渲染搜索框' },
        { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用全部复选框与移动按钮' },
      ] satisfies ApiRow[]}
      code={`import { Transfer } from '@/components/merach-ui';

<Transfer
  titles={['课程库', '本周课程包']}
  defaultTargetKeys={['hiit20', 'row30']}
  onChange={(keys) => console.log(keys)}
  dataSource={[
    { key: 'hiit20', label: 'HIIT 燃脂 20 分钟', description: 'Q1S · 中高强度' },
    { key: 'row30', label: '划船耐力 30 分钟', description: 'Q1S · 稳态' },
    { key: 'stretch15', label: '拉伸恢复 15 分钟', disabled: true },
  ]}
/>`}
    >
      <Demo title="本周课程包" note="勾选课程后通过中间按钮移动；拉伸课程已锁定（disabled），搜索支持按描述过滤。">
        <Field label="搜索"><Segmented options={[{ value: 'on', label: '开启' }, { value: 'off', label: '关闭' }]} value={search} onChange={(v) => setSearch(v)} /></Field>
        <Field label="已选">
          <Value text={`${target.length} / ${COURSES.length}`} />
          <span className="text-[12.5px] text-[var(--muted)]">{chosen || '—'}</span>
        </Field>
        <Transfer
          dataSource={COURSES} targetKeys={target} onChange={(keys) => setTarget(keys)}
          titles={['课程库', '本周课程包']} searchable={search === 'on'}
        />
      </Demo>
    </DocShell>
  );
};

/* --------------------------------- Table --------------------------------- */

/** `type` alias (not `interface`) so it satisfies Table's `Record<string, unknown>` constraint. */
type Equipment = {
  id: string; model: string; name: string; category: string; price: number; sold: number;
  status: 'in-stock' | 'preorder' | 'off';
};
const EQUIPMENT: Equipment[] = [
  { id: 'q1s', model: 'Q1S', name: '磁阻划船机', category: '有氧', price: 1899, sold: 12806, status: 'in-stock' },
  { id: 'p16', model: 'P16', name: '折叠跑步机', category: '有氧', price: 3299, sold: 6432, status: 'in-stock' },
  { id: 's9', model: 'S9', name: '磁控动感单车', category: '有氧', price: 2399, sold: 5318, status: 'preorder' },
  { id: 'k12', model: 'K12', name: '可调壶铃 12kg', category: '力量', price: 699, sold: 9210, status: 'in-stock' },
  { id: 'd20', model: 'D20', name: '包胶哑铃 20kg', category: '力量', price: 459, sold: 15340, status: 'off' },
];
const STATUS: Record<Equipment['status'], { label: string; intent: MerachIntent }> = {
  'in-stock': { label: '在售', intent: 'success' }, preorder: { label: '预售', intent: 'warning' }, off: { label: '停产', intent: 'default' },
};
const EQUIPMENT_COLUMNS: MerachTableColumn<Equipment>[] = [
  { key: 'model', title: '型号', sortable: true, width: 96 },
  { key: 'name', title: '名称', width: 150 },
  { key: 'category', title: '分类', width: 80 },
  { key: 'price', title: '价格', align: 'right', sortable: true, render: (v) => <Price price={Number(v)} size="sm" /> },
  { key: 'sold', title: '销量', align: 'right', sortable: true, render: (v) => <span className="tabular-nums">{Number(v).toLocaleString('zh-CN')}</span> },
  { key: 'status', title: '状态', render: (v) => {
    const s = STATUS[v as Equipment['status']];
    return <Tag variant="soft" intent={s.intent}>{s.label}</Tag>;
  } },
];

const TableDoc: React.FC = () => {
  const [skin, setSkin] = useState<'plain' | 'striped' | 'bordered'>('plain');
  const [density, setDensity] = useState<'md' | 'sm'>('md');
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <DocShell
      intro="数据表格：6px 外框，表头浅灰底 + 13px 中灰文字，支持斑马纹、竖向分隔线、紧凑密度、首列多选与表头点击排序（升序 → 降序 → 还原，aria-sort 同步）。"
      evolution="对齐 AntD Table 的 columns / dataIndex / rowKey / sorter / rowSelection API，排序状态内置并采用 numeric localeCompare，数字列右对齐 + tabular-nums。"
      api={[
        { name: 'columns', type: 'MerachTableColumn<T>[]', desc: 'key / title / dataIndex / align / width / sortable / render' },
        { name: 'dataSource', type: 'T[]', desc: '行数据，T 需满足 Record<string, unknown>' },
        { name: 'rowKey', type: 'keyof T | ((record: T) => string)', desc: '唯一行键字段或取值函数' },
        { name: 'sortable', type: 'boolean', def: 'false', desc: '列属性：表头点击排序，三态循环' },
        { name: 'render', type: '(value: unknown, record: T, index: number) => ReactNode', desc: '列属性：自定义单元格（对象值必须提供）' },
        { name: 'selectable / selectedRowKeys / onSelectionChange', type: 'boolean · string[] · (keys: string[]) => void', def: 'false', desc: '首列多选 + 全选 / 半选，支持受控' },
        { name: 'striped / bordered / compact', type: 'boolean', def: 'false', desc: '斑马纹 / 外框与竖线 / 紧凑内边距' },
        { name: 'loading / emptyText', type: 'boolean · ReactNode', def: 'false · "暂无数据"', desc: '加载遮罩与空态文案' },
      ] satisfies ApiRow[]}
      code={`import { Table, Price } from '@/components/merach-ui';

const rows = [
  { id: 'q1s', model: 'Q1S', name: '磁阻划船机', price: 1899, sold: 12806 },
  { id: 'p16', model: 'P16', name: '折叠跑步机', price: 3299, sold: 6432 },
];

<Table
  rowKey="id"
  dataSource={rows}
  selectable
  columns={[
    { key: 'model', title: '型号', sortable: true },
    { key: 'name', title: '名称' },
    { key: 'price', title: '价格', align: 'right', sortable: true, render: (v) => <Price price={Number(v)} size="sm" /> },
  ]}
/>`}
    >
      <Demo title="器械列表" note="点击「型号 / 价格 / 销量」表头切换排序；勾选行后回显已选 key。">
        <Field label="样式"><Segmented options={[{ value: 'plain', label: '简洁' }, { value: 'striped', label: '斑马纹' }, { value: 'bordered', label: '边框' }]} value={skin} onChange={(v) => setSkin(v)} /></Field>
        <Field label="密度"><Segmented options={[{ value: 'md', label: '标准' }, { value: 'sm', label: '紧凑' }]} value={density} onChange={(v) => setDensity(v)} /></Field>
        <Field label="已选"><Value text={picked.length ? picked.join(', ') : '—'} /></Field>
        <Table<Equipment>
          columns={EQUIPMENT_COLUMNS} dataSource={EQUIPMENT} rowKey="id"
          striped={skin === 'striped'} bordered={skin === 'bordered'} compact={density === 'sm'}
          selectable selectedRowKeys={picked} onSelectionChange={(keys) => setPicked(keys)}
        />
      </Demo>
    </DocShell>
  );
};

/* ---------------------------------- List --------------------------------- */

const ICON_TINT = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14C3FF]/12 text-[#006B99] dark:text-[#14C3FF]';
const WORKOUTS: MerachListItem[] = [
  { key: 'row30', title: '划船耐力 30 分钟 · Q1S', description: '平均桨频 24 spm · 阻力 12 档 · 心率区间 3', meta: '今天 07:12 · 312 kcal',
    avatar: <span className={ICON_TINT}><Dumbbell size={16} aria-hidden /></span>, extra: <Tag variant="soft" intent="success">已完成</Tag> },
  { key: 'strength15', title: '上肢力量 15 分钟 · 哑铃', description: '12 动作 × 3 组 · 组间休息 45 秒', meta: '昨天 19:40 · 186 kcal',
    avatar: <span className={ICON_TINT}><Weight size={16} aria-hidden /></span>, extra: <Tag variant="outline" intent="brand">同步中</Tag> },
  { key: 'bike25', title: '单车冲刺 25 分钟 · S9', description: '间歇 8 × 30 秒 · 峰值功率 320 W', meta: '11 月 28 日 · 275 kcal',
    avatar: <span className={ICON_TINT}><Bike size={16} aria-hidden /></span>, extra: <Tag variant="soft" intent="warning">待同步</Tag> },
  { key: 'core10', title: '核心激活 10 分钟 · 垫上', description: '零器械 · 适合训练前热身', meta: '11 月 27 日 · 64 kcal',
    avatar: <span className={ICON_TINT}><HeartPulse size={16} aria-hidden /></span>, extra: <Tag variant="soft" intent="default">已完成</Tag> },
];

const ListDoc: React.FC = () => {
  const [size, setSize] = useState<'md' | 'sm'>('md');
  const [split, setSplit] = useState<'on' | 'off'>('on');
  const [last, setLast] = useState('—');
  return (
    <DocShell
      intro="结构化列表：6px 外框，可选 header / footer，行由头像 + 标题 + 描述 + 元信息 + 右侧操作区组成；带 onClick 的行渲染为整行按钮并具备 hover / 焦点态，也可用 children 完全自定义。"
      evolution="对齐 AntD List 的 header / footer / split / size / dataSource 语义，行结构精简为单一 MerachListItem 形状，元信息统一 tabular-nums。"
      api={[
        { name: 'items', type: 'MerachListItem[]', desc: '结构化行：key / title / description / avatar / meta / extra / onClick' },
        { name: 'header / footer', type: 'ReactNode', desc: '带分隔线的头部与底部区域' },
        { name: 'children', type: 'ReactNode', desc: '自定义行内容，优先于 items' },
        { name: 'split', type: 'boolean', def: 'true', desc: '行间 1px 分隔线' },
        { name: 'bordered', type: 'boolean', def: 'true', desc: '6px 外框' },
        { name: 'size', type: '"sm" | "md"', def: '"md"', desc: '行内边距密度' },
        { name: 'emptyText', type: 'ReactNode', def: '"暂无数据"', desc: 'items 为空时的占位' },
      ] satisfies ApiRow[]}
      code={`import { List, Tag } from '@/components/merach-ui';
import { Dumbbell } from 'lucide-react';

<List
  header="最近训练"
  footer={<span>本周消耗 1,840 kcal</span>}
  items={[{
    key: 'row30',
    title: '划船耐力 30 分钟 · Q1S',
    description: '平均桨频 24 spm · 阻力 12 档',
    meta: '今天 07:12 · 312 kcal',
    avatar: <Dumbbell size={16} />,
    extra: <Tag variant="soft" intent="success">已完成</Tag>,
    onClick: () => console.log('row30'),
  }]}
/>`}
    >
      <Demo title="最近训练" note="整行可点击（回显 key）；切换密度与分隔线，footer 汇总本周消耗。">
        <Field label="密度"><Segmented options={[{ value: 'md', label: '标准' }, { value: 'sm', label: '紧凑' }]} value={size} onChange={(v) => setSize(v)} /></Field>
        <Field label="分隔线"><Segmented options={[{ value: 'on', label: '显示' }, { value: 'off', label: '隐藏' }]} value={split} onChange={(v) => setSplit(v)} /></Field>
        <Field label="点击"><Value text={last} /></Field>
        <List
          size={size} split={split === 'on'}
          header={<span className="flex items-center gap-2"><Flame size={14} aria-hidden />最近训练</span>}
          footer={<span className="flex justify-between gap-4"><span>共 12 条记录</span><span className="tabular-nums">本周消耗 1,840 kcal</span></span>}
          items={WORKOUTS.map((item) => ({ ...item, onClick: () => setLast(item.key) }))}
        />
      </Demo>
    </DocShell>
  );
};

export const DOCS_ORGANISMS_A: Record<'menu' | 'pageheader' | 'form' | 'transfer' | 'table' | 'list', React.FC> = {
  menu: MenuDoc,
  pageheader: PageHeaderDoc,
  form: FormDoc,
  transfer: TransferDoc,
  table: TableDoc,
  list: ListDoc,
};
