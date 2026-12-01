import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { Download, Play, Settings, Unlink } from 'lucide-react';
import { DocShell, Section, Preview, Field, Segmented } from '../MerachComponentDocs';
import {
  Button, Cascader, ColorPicker, DatePicker, Dropdown, Select, Tag, TimePicker, TreeSelect, MERACH,
} from '@/components/merach-ui';
import type {
  MerachCascaderOption, MerachDropdownItem, MerachDropdownPlacement, MerachDropdownTrigger, MerachSelectOption,
  MerachSelectStatus, MerachSize, MerachTreeSelectNode,
} from '@/components/merach-ui';

/* ==========================================================================
 * Merach Picker Docs — Dropdown / Select / Cascader / TimePicker / DatePicker /
 * ColorPicker / TreeSelect. Live demos use Merach equipment, training and VI data.
 * ========================================================================== */

const SIZE_OPTIONS: { value: MerachSize; label: string }[] = [
  { value: 'sm', label: '小' }, { value: 'md', label: '中' }, { value: 'lg', label: '大' },
];

const Value: React.FC<{ text: string }> = ({ text }) => (
  <Tag variant="soft" intent="brand" className="font-mono text-[11.5px]">{text}</Tag>
);

/** Column-oriented playground shared by every picker doc. */
const Demo: React.FC<{ title: string; note: string; children: ReactNode }> = ({ title, note, children }) => (
  <Section title={title} note={note}><Preview column>{children}</Preview></Section>
);

/* -------------------------------- Dropdown ------------------------------- */

const EQUIPMENT_ACTIONS: MerachDropdownItem[] = [
  { key: 'start', label: '开始训练', icon: <Play size={15} />, shortcut: '⌘⏎' },
  { key: 'settings', label: '设备设置', icon: <Settings size={15} /> },
  { key: 'firmware', label: '检查固件更新', icon: <Download size={15} />, disabled: true },
  { key: 'unlink', label: '解绑设备', icon: <Unlink size={15} />, danger: true, divider: true },
];

const DropdownDoc: React.FC = () => {
  const [last, setLast] = useState('—');
  const [trigger, setTrigger] = useState<MerachDropdownTrigger>('click');
  const [placement, setPlacement] = useState<MerachDropdownPlacement>('bottom-start');
  return (
    <DocShell
      intro="下拉菜单：6px 圆角浮层面板，菜单项支持前置图标、右侧快捷键提示、分割线与 danger 危险态；Escape / 点击外部关闭并在关闭后把焦点还给触发器。"
      evolution="对齐 AntD Dropdown 的 items / onSelect / placement / trigger API，触发方式收口为 click / hover，弹出位置收敛为四个角。"
      api={[
        { name: 'items', type: 'MerachDropdownItem[]', def: '—', desc: '菜单项：key / label / icon / shortcut / disabled / danger / divider' },
        { name: 'onSelect', type: '(key: string, item: MerachDropdownItem) => void', desc: '点击可用菜单项时触发' },
        { name: 'placement', type: '"bottom-start" | "bottom-end" | "top-start" | "top-end"', def: '"bottom-start"', desc: '面板相对触发器的弹出位置' },
        { name: 'trigger', type: '"click" | "hover"', def: '"click"', desc: '打开方式；hover 带短延迟避免误触' },
        { name: 'open / onOpenChange', type: 'boolean · (open: boolean) => void', desc: '受控显隐与变更回调' },
        { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用触发器并屏蔽打开' },
        { name: 'children', type: 'ReactNode', def: '—', desc: '触发元素，自动注入 aria-expanded / aria-haspopup' },
      ]}
      code={`import { Dropdown, Button } from '@/components/merach-ui';
import { Play, Unlink } from 'lucide-react';

<Dropdown
  items={[
    { key: 'start', label: '开始训练', icon: <Play size={15} />, shortcut: '⌘⏎' },
    { key: 'unlink', label: '解绑设备', icon: <Unlink size={15} />, danger: true, divider: true },
  ]}
  onSelect={(key) => console.log(key)}
  placement="bottom-end"
  trigger="hover"
>
  <Button variant="outline">MR-980 划船机</Button>
</Dropdown>`}
    >
      <Demo title="设备操作菜单" note="切换触发方式与弹出位置，选择菜单项后在此回显。">
        <Field label="触发方式">
          <Segmented options={[{ value: 'click', label: '点击' }, { value: 'hover', label: '悬停' }]} value={trigger} onChange={setTrigger} />
        </Field>
        <Field label="弹出位置">
          <Segmented<MerachDropdownPlacement>
            options={[
              { value: 'bottom-start', label: '下左' }, { value: 'bottom-end', label: '下右' },
              { value: 'top-start', label: '上左' }, { value: 'top-end', label: '上右' },
            ]}
            value={placement} onChange={setPlacement}
          />
        </Field>
        <Field label="操作">
          <Dropdown items={EQUIPMENT_ACTIONS} onSelect={(_key, item) => setLast(item.label as string)} trigger={trigger} placement={placement}>
            <Button variant="outline" icon={<Settings size={15} />}>MR-980 划船机</Button>
          </Dropdown>
          <Value text={last} />
        </Field>
      </Demo>
    </DocShell>
  );
};

/* --------------------------------- Select -------------------------------- */

const SERIES_OPTIONS: MerachSelectOption[] = [
  { value: 'mr-980', label: 'MR-980 划船机', description: '磁阻 32 档 · 木质轨道' },
  { value: 'mr-957', label: 'MR-957 椭圆机', description: '前驱飞轮 · 24 档电磁阻' },
  { value: 'mr-663', label: 'MR-663 动感单车', description: '磁控静音 · 飞轮 13kg' },
  { value: 'mr-209', label: 'MR-209 可调哑铃', description: '2–24kg · 快速换片' },
];

const SelectDoc: React.FC = () => {
  const [series, setSeries] = useState('mr-980');
  const [kits, setKits] = useState<string[]>(['mr-980', 'mr-209']);
  const [status, setStatus] = useState<MerachSelectStatus>('default');
  return (
    <DocShell
      intro="选择器：面板内每项可带副标题描述（设备规格、阻力参数），支持多选标签回显、面板内搜索、一键清空与 error / success 校验态，焦点环为星河蓝 #14C3FF。"
      evolution="沿用 AntD Select 的 options / value / multiple / searchable / clearable API，补充 NutUI 式 label / helperText 表单行与 status 校验态。"
      api={[
        { name: 'options', type: 'MerachSelectOption[]', def: '[]', desc: '选项：value / label / description / disabled' },
        { name: 'value / defaultValue', type: 'string | string[]', def: '"" / []', desc: '受控 / 非受控值，多选模式传数组' },
        { name: 'onChange', type: '(value: string | string[]) => void', desc: '值变化回调，多选模式返回数组' },
        { name: 'multiple', type: 'boolean', def: 'false', desc: '多选模式，选中项以标签展示' },
        { name: 'searchable / clearable', type: 'boolean', def: 'false', desc: '面板内过滤输入框 / 有值时显示清空按钮' },
        { name: 'status', type: '"default" | "error" | "success"', def: '"default"', desc: '校验状态描边' },
        { name: 'label / helperText', type: 'string', desc: '字段标签与下方辅助 / 错误文案' },
        { name: 'placeholder / emptyText', type: 'string', def: '"请选择" / "无匹配选项"', desc: '占位文案 / 搜索无结果文案' },
        { name: 'size / disabled', type: 'MerachSize · boolean', def: '"md" · false', desc: '尺寸与禁用态' },
      ]}
      code={`import { Select } from '@/components/merach-ui';
import { useState } from 'react';

const options = [
  { value: 'mr-980', label: 'MR-980 划船机', description: '磁阻 32 档' },
  { value: 'mr-957', label: 'MR-957 椭圆机', description: '前驱飞轮' },
];

export function Demo() {
  const [series, setSeries] = useState('mr-980');
  return (
    <Select
      label="主训练器械"
      options={options}
      value={series}
      onChange={(v) => setSeries(v as string)}
      searchable
      clearable
    />
  );
}`}
    >
      <Demo title="器械与套装" note="单选带描述与搜索；多选以标签回显；status 切换校验描边。">
        <Field label="校验状态">
          <Segmented<MerachSelectStatus> options={[{ value: 'default', label: '默认' }, { value: 'success', label: '通过' }, { value: 'error', label: '错误' }]} value={status} onChange={setStatus} />
        </Field>
        <Field label="主器械">
          <Select label="主训练器械" options={SERIES_OPTIONS} value={series} onChange={(v) => setSeries(v as string)} searchable clearable status={status} helperText={status === 'error' ? '请选择已绑定的器械' : undefined} />
          <Value text={series} />
        </Field>
        <Field label="家庭套装">
          <Select label="家庭健身房套装" options={SERIES_OPTIONS} value={kits} onChange={(v) => setKits(v as string[])} multiple clearable placeholder="可多选" />
        </Field>
      </Demo>
    </DocShell>
  );
};

/* --------------------------------- Cascader -------------------------------- */

const CATEGORY_TREE: MerachCascaderOption[] = [
  { value: 'cardio', label: '有氧器械', children: [
    { value: 'rowing', label: '划船机' }, { value: 'elliptical', label: '椭圆机' }, { value: 'bike', label: '动感单车' },
  ] },
  { value: 'strength', label: '力量器械', children: [{ value: 'dumbbell', label: '可调哑铃' }, { value: 'kettlebell', label: '壶铃' }] },
  { value: 'accessory', label: '配件', children: [{ value: 'heart-rate', label: '心率带' }, { value: 'mat', label: '瑜伽垫' }] },
];

const CascaderDoc: React.FC = () => {
  const [path, setPath] = useState<string[]>(['cardio', 'rowing']);
  const [everyLevel, setEveryLevel] = useState<'leaf' | 'each'>('leaf');
  return (
    <DocShell
      intro="级联选择：逐列展开的类目路径选择，触发器以「 / 」拼接路径文案；changeOnSelect 允许选中任意一级即提交，适合商城类目筛选这类非叶子也可作为筛选条件的场景。"
      evolution="沿用 AntD Cascader 的 options / value / changeOnSelect / separator API，value 统一为每级一个值的路径数组。"
      api={[
        { name: 'options', type: 'MerachCascaderOption[]', def: '[]', desc: '树形选项：value / label / disabled / children' },
        { name: 'value / defaultValue', type: 'string[]', def: '[]', desc: '受控 / 非受控路径，每级一个值' },
        { name: 'onChange', type: '(values: string[], selectedOptions: MerachCascaderOption[]) => void', desc: '提交路径与对应选项' },
        { name: 'changeOnSelect', type: 'boolean', def: 'false', desc: '点击任意一级即提交，而非仅叶子' },
        { name: 'separator / clearable', type: 'string · boolean', def: '" / " · false', desc: '路径文案分隔符 / 清空按钮' },
        { name: 'label / placeholder', type: 'string', def: '— / "请选择"', desc: '字段标签与占位文案' },
        { name: 'size / disabled', type: 'MerachSize · boolean', def: '"md" · false', desc: '尺寸与禁用态' },
      ]}
      code={`import { Cascader } from '@/components/merach-ui';

const options = [
  { value: 'cardio', label: '有氧器械', children: [{ value: 'rowing', label: '划船机' }] },
  { value: 'strength', label: '力量器械', children: [{ value: 'dumbbell', label: '可调哑铃' }] },
];

export function Demo() {
  return (
    <Cascader
      label="商品类目"
      options={options}
      defaultValue={['cardio', 'rowing']}
      onChange={(values, selected) => console.log(values, selected)}
      changeOnSelect
      clearable
    />
  );
}`}
    >
      <Demo title="商城类目路径" note="切换「仅叶子」与「每级可选」，观察非叶子节点是否可直接提交。">
        <Field label="提交时机">
          <Segmented options={[{ value: 'leaf', label: '仅叶子' }, { value: 'each', label: '每级可选' }]} value={everyLevel} onChange={setEveryLevel} />
        </Field>
        <Field label="类目">
          <Cascader label="商品类目" options={CATEGORY_TREE} value={path} onChange={(values) => setPath(values)} changeOnSelect={everyLevel === 'each'} clearable />
          <Value text={path.join(' / ') || '—'} />
        </Field>
      </Demo>
    </DocShell>
  );
};

/* ------------------------------- TimePicker ------------------------------- */

const TimePickerDoc: React.FC = () => {
  const [start, setStart] = useState('07:30');
  const [rest, setRest] = useState('00:45');
  const [precision, setPrecision] = useState<'minute' | 'second'>('minute');
  return (
    <DocShell
      intro="时间选择：滚动列（时 / 分 / 秒）+ 底部「此刻 / 确定」操作条，minuteStep 可按 5 / 15 分钟列出分钟项，适合训练时段、间歇倒计时等需要整点对齐的场景。"
      evolution="沿用 AntD TimePicker 的 value / showSeconds / minuteStep 语义，值格式固定为 HH:mm 或 HH:mm:ss 字符串。"
      api={[
        { name: 'value / defaultValue', type: 'string', def: '""', desc: 'HH:mm，开启 showSeconds 后为 HH:mm:ss；空串表示未选' },
        { name: 'onChange', type: '(value: string) => void', desc: '点击「此刻」「确定」或清空时触发' },
        { name: 'showSeconds', type: 'boolean', def: 'false', desc: '渲染秒列并输出 HH:mm:ss' },
        { name: 'minuteStep', type: 'number', def: '1', desc: '分钟列项的间隔' },
        { name: 'clearable', type: 'boolean', def: 'false', desc: '有值时显示清空按钮' },
        { name: 'label / placeholder', type: 'string', def: '— / "请选择时间"', desc: '字段标签与占位文案' },
        { name: 'size / disabled', type: 'MerachSize · boolean', def: '"md" · false', desc: '尺寸与禁用态' },
      ]}
      code={`import { TimePicker } from '@/components/merach-ui';
import { useState } from 'react';

export function Demo() {
  const [start, setStart] = useState('07:30');
  return (
    <>
      <TimePicker label="训练开始" value={start} onChange={setStart} minuteStep={5} clearable />
      <TimePicker label="间歇倒计时" defaultValue="00:45" showSeconds />
    </>
  );
}`}
    >
      <Demo title="训练时间" note="开始时间按 5 分钟对齐；切换精度查看间歇时长的秒列。">
        <Field label="精度">
          <Segmented options={[{ value: 'minute', label: 'HH:mm' }, { value: 'second', label: 'HH:mm:ss' }]} value={precision} onChange={setPrecision} />
        </Field>
        <Field label="训练开始">
          <TimePicker label="训练开始" value={start} onChange={setStart} minuteStep={5} clearable />
          <Value text={start || '—'} />
        </Field>
        <Field label="间歇时长">
          <TimePicker label="间歇时长" value={rest} onChange={setRest} showSeconds={precision === 'second'} clearable />
          <Value text={rest || '—'} />
        </Field>
      </Demo>
    </DocShell>
  );
};

/* ------------------------------- DatePicker ------------------------------- */

const DatePickerDoc: React.FC = () => {
  const [day, setDay] = useState('2026-12-05');
  const [booking, setBooking] = useState('');
  const [size, setSize] = useState<MerachSize>('md');
  return (
    <DocShell
      intro="日期选择：月历面板 + 「今天」快捷入口，minDate / maxDate 限定可选范围（如到店服务预约窗口），今天使用星河蓝 #14C3FF 标识。"
      evolution="沿用 AntD DatePicker 的 value / minDate / maxDate 语义，值格式固定为 YYYY-MM-DD 字符串，不引入 dayjs 依赖。"
      api={[
        { name: 'value / defaultValue', type: 'string', def: '""', desc: 'YYYY-MM-DD；空串表示未选' },
        { name: 'onChange', type: '(value: string) => void', desc: '选择日期、「今天」或清空时触发' },
        { name: 'minDate / maxDate', type: 'string', desc: '可选范围（YYYY-MM-DD），范围外日期禁用' },
        { name: 'clearable', type: 'boolean', def: 'false', desc: '有值时显示清空按钮' },
        { name: 'label / placeholder', type: 'string', def: '— / "请选择日期"', desc: '字段标签与占位文案' },
        { name: 'size / disabled', type: 'MerachSize · boolean', def: '"md" · false', desc: '尺寸与禁用态' },
      ]}
      code={`import { DatePicker } from '@/components/merach-ui';

export function Demo() {
  return (
    <DatePicker
      label="到店服务预约"
      defaultValue="2026-12-05"
      onChange={(date) => console.log(date)}
      minDate="2026-11-30"
      maxDate="2026-12-31"
      clearable
    />
  );
}`}
    >
      <Demo title="训练与预约日期" note="预约窗口限定在 2026-11-30 至 2026-12-31，范围外日期禁用。">
        <Field label="尺寸">
          <Segmented options={SIZE_OPTIONS} value={size} onChange={setSize} />
        </Field>
        <Field label="训练日">
          <DatePicker label="本周训练日" value={day} onChange={setDay} size={size} clearable />
          <Value text={day || '—'} />
        </Field>
        <Field label="到店预约">
          <DatePicker label="到店服务预约" value={booking} onChange={setBooking} minDate="2026-11-30" maxDate="2026-12-31" placeholder="选择 12 月内的日期" size={size} clearable />
          <Value text={booking || '—'} />
        </Field>
      </Demo>
    </DocShell>
  );
};

/* ------------------------------- ColorPicker ------------------------------ */

const ColorPickerDoc: React.FC = () => {
  const [color, setColor] = useState<string>(MERACH.starRiver);
  const [showText, setShowText] = useState<'text' | 'chip'>('text');
  return (
    <DocShell
      intro="颜色选择：4px 色块触发器打开浮层，内置 Merach VI 预设色板、原生取色器与经过校验的 HEX 输入框，输出统一为大写 #RRGGBB。"
      evolution="对齐 AntD ColorPicker 的 value / presets / showText API，默认预设即 Merach VI 色板，移除渐变面板以保持克制。"
      api={[
        { name: 'value / defaultValue', type: 'string', def: '"#14C3FF"', desc: '大写 #RRGGBB' },
        { name: 'onChange', type: '(value: string) => void', desc: '每次提交有效颜色时触发' },
        { name: 'presets', type: 'string[]', def: 'Merach VI 色板', desc: '面板内预设色块列表' },
        { name: 'showText', type: 'boolean', def: 'true', desc: '触发器旁显示 HEX 文本' },
        { name: 'label / disabled', type: 'string · boolean', def: '— · false', desc: '字段标签与禁用态' },
      ]}
      code={`import { ColorPicker } from '@/components/merach-ui';

export function Demo() {
  return (
    <ColorPicker
      label="主题强调色"
      defaultValue="#14C3FF"
      onChange={(hex) => console.log(hex)}
      presets={['#14C3FF', '#FF7049', '#08D994', '#179DFC', '#000000']}
    />
  );
}`}
    >
      <Demo title="器械主题色" note="预设为 Merach VI 色板；实时预览按钮强调色。">
        <Field label="触发器">
          <Segmented options={[{ value: 'text', label: '色块 + HEX' }, { value: 'chip', label: '仅色块' }]} value={showText} onChange={setShowText} />
        </Field>
        <Field label="强调色">
          <ColorPicker label="器械主题色" value={color} onChange={setColor} showText={showText === 'text'} />
          <span className="inline-flex h-9 items-center rounded-[4px] px-4 text-[13px] font-medium text-black" style={{ background: color }}>
            预览按钮 {color}
          </span>
        </Field>
      </Demo>
    </DocShell>
  );
};

/* -------------------------------- TreeSelect ------------------------------ */

const STORE_TREE: MerachTreeSelectNode[] = [
  { key: 'cardio', title: '有氧器械', children: [
    { key: 'rowing', title: '划船机' }, { key: 'elliptical', title: '椭圆机' }, { key: 'bike', title: '动感单车' },
  ] },
  { key: 'strength', title: '力量器械', children: [{ key: 'dumbbell', title: '可调哑铃' }, { key: 'kettlebell', title: '壶铃', disabled: true }] },
  { key: 'accessory', title: '配件', children: [{ key: 'heart-rate', title: '心率带' }] },
];

const TreeSelectDoc: React.FC = () => {
  const [category, setCategory] = useState('rowing');
  const [tags, setTags] = useState<string[]>(['cardio', 'dumbbell']);
  return (
    <DocShell
      intro="树选择：在下拉面板内渲染可展开的树结构，单选返回叶子标题，多选模式父子级联勾选并以标签回显；支持面板内搜索与 defaultExpandAll。"
      evolution="沿用 AntD TreeSelect 的 treeData / multiple / searchable / defaultExpandAll API，节点结构收敛为 key / title / children。"
      api={[
        { name: 'treeData', type: 'MerachTreeSelectNode[]', def: '[]', desc: '树节点：key / title / disabled / children' },
        { name: 'value / defaultValue', type: 'string | string[]', def: '"" / []', desc: '受控 / 非受控值，多选模式传数组' },
        { name: 'onChange', type: '(value: string | string[]) => void', desc: '值变化回调' },
        { name: 'multiple', type: 'boolean', def: 'false', desc: '多选模式，父子节点级联勾选' },
        { name: 'searchable / clearable', type: 'boolean', def: 'false', desc: '面板内搜索 / 清空按钮' },
        { name: 'defaultExpandAll', type: 'boolean', def: 'false', desc: '挂载时展开所有父节点' },
        { name: 'label / placeholder', type: 'string', def: '— / "请选择"', desc: '字段标签与占位文案' },
        { name: 'size / disabled', type: 'MerachSize · boolean', def: '"md" · false', desc: '尺寸与禁用态' },
      ]}
      code={`import { TreeSelect } from '@/components/merach-ui';
import { useState } from 'react';

const treeData = [
  { key: 'cardio', title: '有氧器械', children: [{ key: 'rowing', title: '划船机' }] },
  { key: 'strength', title: '力量器械', children: [{ key: 'dumbbell', title: '可调哑铃' }] },
];

export function Demo() {
  const [category, setCategory] = useState('rowing');
  return (
    <TreeSelect
      label="所属类目"
      treeData={treeData}
      value={category}
      onChange={(v) => setCategory(v as string)}
      searchable
      defaultExpandAll
    />
  );
}`}
    >
      <Demo title="商品类目树" note="单选定位叶子类目；多选父子级联勾选，壶铃节点已禁用。">
        <Field label="单选">
          <TreeSelect label="所属类目" treeData={STORE_TREE} value={category} onChange={(v) => setCategory(v as string)} searchable clearable defaultExpandAll />
          <Value text={category} />
        </Field>
        <Field label="多选">
          <TreeSelect label="推荐分类" treeData={STORE_TREE} value={tags} onChange={(v) => setTags(v as string[])} multiple clearable defaultExpandAll placeholder="选择要推荐的分类" />
          <Value text={tags.join(', ') || '—'} />
        </Field>
      </Demo>
    </DocShell>
  );
};

export const DOCS_PICKERS: Record<'dropdown' | 'select' | 'cascader' | 'timepicker' | 'datepicker' | 'colorpicker' | 'treeselect', React.FC> = {
  dropdown: DropdownDoc,
  select: SelectDoc,
  cascader: CascaderDoc,
  timepicker: TimePickerDoc,
  datepicker: DatePickerDoc,
  colorpicker: ColorPickerDoc,
  treeselect: TreeSelectDoc,
};
