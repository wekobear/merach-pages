import React, { useState } from 'react';
import { DocShell, Section, Preview, Field, Segmented, type ApiRow } from '../MerachComponentDocs';
import {
  Image,
  Watermark,
  Search,
  AutoComplete,
  InputTag,
  Upload,
  type MerachAutoCompleteOption,
  type MerachUploadFile,
} from '@/components/merach-ui';

/* Docs for the media & entry group: Image / Watermark / Search / AutoComplete / InputTag / Upload. */

/** Inline SVG placeholder so the demos never depend on a remote product image. */
const art = (label: string, bg: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">` +
      `<rect width="640" height="480" fill="${bg}"/><circle cx="320" cy="210" r="96" fill="#14C3FF"/>` +
      `<path d="M190 420h260" stroke="#141414" stroke-width="16" stroke-linecap="round"/>` +
      `<text x="320" y="372" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="34" fill="#141414">${label}</text></svg>`,
  )}`;

const TREADMILL = art('MR-517 跑步机', '#F1F0EC');
const ROWER = art('MR-901 划船机', '#E4E8EB');

/* --------------------------------- Image --------------------------------- */

const IMAGE_API: ApiRow[] = [
  { name: 'src', type: 'string', desc: '图片地址（必填）' },
  { name: 'alt', type: 'string', def: '""', desc: '替代文本；空字符串视为装饰图' },
  { name: 'width / height', type: 'number | string', desc: '画框宽高，像素或任意 CSS 值' },
  { name: 'aspectRatio', type: 'number | string', desc: '画框 aspect-ratio，如 `4 / 3`' },
  { name: 'fit', type: "'cover' | 'contain' | 'fill' | 'none'", def: '"cover"', desc: 'object-fit 适应方式' },
  { name: 'radius', type: "'none' | 'sm' | 'md' | 'full'", def: '"sm"', desc: '画框圆角' },
  { name: 'lazy', type: 'boolean', def: 'true', desc: '离屏懒加载' },
  { name: 'placeholder', type: 'ReactNode', desc: '加载完成前覆盖在画框上的占位' },
  { name: 'fallback', type: 'ReactNode', desc: '加载失败时渲染的回退内容' },
  { name: 'caption', type: 'ReactNode', desc: '图注，渲染在图片下方' },
  { name: 'previewable', type: 'boolean', def: 'false', desc: '点击 / Enter / Space 打开全屏预览' },
  { name: 'open / defaultOpen', type: 'boolean', desc: '受控 / 非受控预览开关' },
  { name: 'onOpenChange', type: '(open: boolean) => void', desc: '预览打开或关闭时触发' },
  { name: 'className / style', type: 'string / CSSProperties', desc: '应用至 <figure>' },
];

const IMAGE_CODE = `import { Image } from '@/components/merach-ui';

<Image
  src={cover}
  alt="Merach MR-517 跑步机"
  width={220}
  aspectRatio="4 / 3"
  fit="cover"
  radius="sm"
  previewable
  caption="MR-517 跑步机 · 4:3 画框"
/>

// 失败回退 + 自定义占位
<Image src={broken} width={140} height={140} radius="md"
  placeholder={<span>加载中…</span>}
  fallback={<span>图片不可用</span>}
/>`;

const ImageDoc: React.FC = () => {
  const [fit, setFit] = useState<'cover' | 'contain'>('cover');
  const [radius, setRadius] = useState<'sm' | 'md' | 'full'>('sm');
  const [preview, setPreview] = useState<'on' | 'off'>('on');
  return (
    <DocShell
      intro="图片：画框固定 aspect-ratio 占位避免布局抖动，默认懒加载；加载中显示脉冲占位，失败回退为 ImageOff 图标，可选图注与键盘可达的全屏预览。"
      evolution="承接 NutUI Image 的 lazy / placeholder / error 状态，预览改为 80% 黑遮罩 + 右上 40px 关闭按钮，焦点环统一 #14C3FF。"
      api={IMAGE_API}
      code={IMAGE_CODE}
    >
      <Section title="基础用法" note="切换适应方式与圆角，点击图片打开全屏预览（点击遮罩关闭）。">
        <Preview column>
          <Field label="适应方式">
            <Segmented options={[{ value: 'cover', label: 'cover 裁切' }, { value: 'contain', label: 'contain 完整' }]} value={fit} onChange={setFit} />
          </Field>
          <Field label="圆角">
            <Segmented options={[{ value: 'sm', label: 'sm 4px' }, { value: 'md', label: 'md 6px' }, { value: 'full', label: 'full' }]} value={radius} onChange={setRadius} />
          </Field>
          <Field label="点击预览">
            <Segmented options={[{ value: 'on', label: '开启' }, { value: 'off', label: '关闭' }]} value={preview} onChange={setPreview} />
          </Field>
        </Preview>
        <Preview className="mt-3">
          <Image src={TREADMILL} alt="Merach MR-517 跑步机" width={224} aspectRatio="4 / 3" fit={fit} radius={radius} previewable={preview === 'on'} caption="MR-517 跑步机 · 4:3 画框" />
          <Image src={ROWER} alt="Merach MR-901 划船机" width={168} aspectRatio="1 / 1" fit={fit} radius={radius} previewable={preview === 'on'} caption="MR-901 划船机 · 1:1" />
        </Preview>
      </Section>
      <Section title="占位与失败回退" note="左：自定义 placeholder；右：故意使用不存在的地址触发 fallback。">
        <Preview>
          <Image src={TREADMILL} alt="MR-517" width={140} height={140} radius="md" lazy={false} placeholder={<span className="text-[12px] text-[var(--muted)]">加载中…</span>} />
          <Image src="/assets/does-not-exist.png" alt="" width={140} height={140} radius="md" fallback={<span className="text-[12px] text-[var(--muted)]">图片不可用</span>} />
        </Preview>
      </Section>
    </DocShell>
  );
};

/* ------------------------------- Watermark ------------------------------- */

const WATERMARK_API: ApiRow[] = [
  { name: 'content', type: 'string | string[]', def: '"MERACH"', desc: '水印文本；数组为多行堆叠' },
  { name: 'rotate', type: 'number', def: '-22', desc: '旋转角度（度）' },
  { name: 'opacity', type: 'number', def: '0.08', desc: '水印透明度' },
  { name: 'fontSize', type: 'number', def: '13', desc: '字号（px）' },
  { name: 'gap', type: '[number, number]', def: '[96, 72]', desc: '瓦片水平 / 垂直间距（px）' },
  { name: 'zIndex', type: 'number', def: '10', desc: '水印层层级' },
  { name: 'fullPage', type: 'boolean', def: 'false', desc: '覆盖整个视口而非 children 容器' },
  { name: 'children', type: 'ReactNode', desc: '被包裹内容（fullPage 时忽略）' },
  { name: 'className / style', type: 'string / CSSProperties', desc: '应用至外层容器' },
];

const WATERMARK_CODE = `import { Watermark } from '@/components/merach-ui';

<Watermark content={['麦瑞克 内部资料', '禁止外传']} opacity={0.08} rotate={-22}>
  <div className="rounded-[6px] border bg-[var(--surface)] p-5">订单详情…</div>
</Watermark>

// 全屏（固定定位，不拦截指针事件）
<Watermark fullPage content="MERACH" />`;

const WatermarkDoc: React.FC = () => {
  const [tone, setTone] = useState<'light' | 'normal' | 'strong'>('normal');
  const [content, setContent] = useState<'order' | 'brand'>('order');
  const [fullPage, setFullPage] = useState<'off' | 'on'>('off');
  const opacity = { light: 0.05, normal: 0.08, strong: 0.16 }[tone];
  const text = content === 'brand' ? 'MERACH' : ['麦瑞克 内部资料', '禁止外传'];
  return (
    <DocShell
      intro="水印：文字以 SVG 瓦片平铺，通过 CSS mask 着色，因此颜色跟随主题前景色，暗色模式自动反白，不拦截任何指针事件。"
      evolution="保留 AntD Watermark 的 content / rotate / gap / zIndex / fullPage API，瓦片按文本宽度（中日韩 1em、拉丁 0.6em）自动计算，无需手调 width。"
      api={WATERMARK_API}
      code={WATERMARK_CODE}
    >
      <Section title="基础用法" note="包裹任意内容即可；开启「全屏」会覆盖整个文档页。">
        <Preview column>
          <Field label="浓度">
            <Segmented options={[{ value: 'light', label: '淡 0.05' }, { value: 'normal', label: '标准 0.08' }, { value: 'strong', label: '深 0.16' }]} value={tone} onChange={setTone} />
          </Field>
          <Field label="内容">
            <Segmented options={[{ value: 'order', label: '两行中文' }, { value: 'brand', label: 'MERACH' }]} value={content} onChange={setContent} />
          </Field>
          <Field label="全屏">
            <Segmented options={[{ value: 'off', label: '容器内' }, { value: 'on', label: 'fullPage' }]} value={fullPage} onChange={setFullPage} />
          </Field>
        </Preview>
        {fullPage === 'on' && <Watermark fullPage content={text} opacity={opacity} />}
        <Watermark content={text} opacity={opacity} className="mt-3 overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)]/70">
          <div className="bg-[var(--surface)] p-5 text-[13px] text-[var(--foreground)]">
            <div className="text-[14px] font-semibold">订单 MR2026113000821</div>
            <p className="mt-2 text-[var(--muted)]">MR-901 划船机 × 1 · 已发货 · 顺丰 SF1388 2271 4400</p>
            <p className="mt-1 text-[var(--muted)]">收件人：王女士 138****6602 · 杭州市滨江区</p>
          </div>
        </Watermark>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Search -------------------------------- */

const HOT_WORDS = ['划船机', '跑步机', '动感单车', '椭圆机'];

const SEARCH_API: ApiRow[] = [
  { name: 'value / defaultValue', type: 'string', def: '""', desc: '受控 / 非受控输入值' },
  { name: 'onChange', type: '(value: string) => void', desc: '输入变化时触发' },
  { name: 'onSearch', type: '(value: string) => void', desc: 'Enter、操作按钮或建议词点击时触发；清空时收到 ""' },
  { name: 'placeholder', type: 'string', def: '"搜索"', desc: '占位文字' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", def: '"md"', desc: '输入框高度与字号' },
  { name: 'shape', type: "'pill' | 'default'", def: '"pill"', desc: '200px 胶囊暖灰底 / 4px 描边输入框' },
  { name: 'clearable', type: 'boolean', def: 'true', desc: '有内容时显示清空按钮' },
  { name: 'loading', type: 'boolean', def: 'false', desc: '搜索图标换成加载中并禁止提交' },
  { name: 'shortcut', type: 'string', desc: '右侧键盘提示，如 "⌘K"' },
  { name: 'suggestions', type: 'string[]', desc: '输入框下方的建议词胶囊，点击即提交' },
  { name: 'actionText', type: 'string', desc: '右侧操作按钮文字，缺省不渲染' },
  { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用整条搜索框与建议词' },
  { name: 'ariaLabel', type: 'string', def: '"搜索"', desc: 'searchbox 的无障碍名称' },
  { name: 'className / style', type: 'string / CSSProperties', desc: '应用至 <form>' },
];

const SEARCH_CODE = `import { Search } from '@/components/merach-ui';

<Search
  shape="pill"
  shortcut="⌘K"
  suggestions={['划船机', '跑步机', '动感单车']}
  onSearch={(keyword) => router.push(\`/search?q=\${keyword}\`)}
/>

// 表单内使用 4px 描边形态 + 操作按钮
<Search shape="default" actionText="搜索" clearable={false} size="lg" />`;

const SearchDoc: React.FC = () => {
  const [shape, setShape] = useState<'pill' | 'default'>('pill');
  const [size, setSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [variant, setVariant] = useState<'plain' | 'button' | 'loading'>('plain');
  const [query, setQuery] = useState('');
  const [last, setLast] = useState('');
  return (
    <DocShell
      intro="搜索框：对齐官网首页 200px 胶囊 + #F9F8F5 暖灰底形态，支持 ⌘K 快捷键提示、建议词胶囊与右侧操作按钮；聚焦统一 #14C3FF 描边 + 20% 光环。"
      evolution="沿用 AntD Input.Search 的 onSearch / loading / enterButton 语义，按钮文案改名 actionText；补充 shortcut 与 suggestions 以承接首页搜索场景。"
      api={SEARCH_API}
      code={SEARCH_CODE}
    >
      <Section title="首页搜索框" note="按 Enter、点击按钮或建议词提交；清空按钮也会触发 onSearch('')。">
        <Preview column>
          <Field label="形态">
            <Segmented options={[{ value: 'pill', label: 'pill 胶囊' }, { value: 'default', label: 'default 4px' }]} value={shape} onChange={setShape} />
          </Field>
          <Field label="尺寸">
            <Segmented options={[{ value: 'sm', label: 'sm' }, { value: 'md', label: 'md' }, { value: 'lg', label: 'lg' }]} value={size} onChange={setSize} />
          </Field>
          <Field label="扩展">
            <Segmented options={[{ value: 'plain', label: '快捷键提示' }, { value: 'button', label: '操作按钮' }, { value: 'loading', label: '加载中' }]} value={variant} onChange={setVariant} />
          </Field>
          <div className="mx-auto w-full max-w-[520px]">
            <Search
              value={query}
              onChange={setQuery}
              onSearch={setLast}
              shape={shape}
              size={size}
              shortcut={variant === 'plain' ? '⌘K' : undefined}
              actionText={variant === 'button' ? '搜索' : undefined}
              loading={variant === 'loading'}
              suggestions={HOT_WORDS}
            />
          </div>
          <p className="text-center text-[12.5px] text-[var(--muted)]" aria-live="polite">
            {last ? `已提交搜索：${last}` : '按 Enter 或点击建议词提交搜索'}
          </p>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* ------------------------------ AutoComplete ----------------------------- */

const PRODUCTS: Array<string | MerachAutoCompleteOption> = [
  { value: 'MR-517', label: 'MR-517 跑步机', description: '家用静音 · 32 档磁阻' },
  { value: 'MR-901', label: 'MR-901 划船机', description: '水磁双阻 · 折叠收纳' },
  { value: 'MR-302', label: 'MR-302 动感单车', description: '8kg 飞轮 · 课程联动' },
  { value: 'MR-668', label: 'MR-668 椭圆机', description: '前驱 · 20 档坡度' },
  { value: 'MR-019', label: 'MR-019 筋膜枪', description: '五档转速 · 静音电机', disabled: true },
];

const AUTOCOMPLETE_API: ApiRow[] = [
  { name: 'options', type: 'Array<string | MerachAutoCompleteOption>', desc: '选项列表（必填）；字符串视为 { value }' },
  { name: 'value / defaultValue', type: 'string', def: '""', desc: '受控 / 非受控输入值' },
  { name: 'onChange', type: '(value: string) => void', desc: '输入变化时触发' },
  { name: 'onSelect', type: '(value: string, option: MerachAutoCompleteOption) => void', desc: '从下拉中选择选项时触发' },
  { name: 'filterOption', type: 'boolean | (input, option) => boolean', def: 'true', desc: 'true 为大小写不敏感子串匹配；函数自定义过滤' },
  { name: 'placeholder', type: 'string', def: '"请输入"', desc: '占位文字' },
  { name: 'label', type: 'string', desc: '字段标签，同时作为 listbox 名称' },
  { name: 'emptyText', type: 'string', def: '"无匹配结果"', desc: '无选项时的面板文案' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", def: '"md"', desc: '输入框高度与字号' },
  { name: 'shape', type: "'default' | 'pill'", def: '"default"', desc: '4px 描边 / 200px 胶囊暖灰底' },
  { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用输入与下拉' },
  { name: 'clearable', type: 'boolean', def: 'false', desc: '显示清空按钮（替换下拉箭头）' },
  { name: 'className / style', type: 'string / CSSProperties', desc: '应用至根容器' },
];

const AUTOCOMPLETE_CODE = `import { AutoComplete } from '@/components/merach-ui';

<AutoComplete
  label="商品型号"
  options={[
    { value: 'MR-517', label: 'MR-517 跑步机', description: '家用静音 · 32 档磁阻' },
    { value: 'MR-901', label: 'MR-901 划船机', description: '水磁双阻 · 折叠收纳' },
  ]}
  clearable
  onSelect={(value) => form.setFieldValue('sku', value)}
/>`;

const AutoCompleteDoc: React.FC = () => {
  const [shape, setShape] = useState<'default' | 'pill'>('default');
  const [clearable, setClearable] = useState<'on' | 'off'>('on');
  const [picked, setPicked] = useState('');
  return (
    <DocShell
      intro="自动完成：输入即筛选下拉面板，匹配子串以星河蓝加粗高亮；↑/↓ 循环并跳过禁用项，Enter 确认，Esc 收起，完整 WAI-ARIA combobox 语义。"
      evolution="保留 AntD AutoComplete 的 options / filterOption / onSelect API，新增 shape 胶囊形态与 description 副标题，面板圆角 6px 并跟随主题遮罩色。"
      api={AUTOCOMPLETE_API}
      code={AUTOCOMPLETE_CODE}
    >
      <Section title="商品型号联想" note="试试输入「MR」或「跑」，MR-019 为禁用项不可选。">
        <Preview column>
          <Field label="形态">
            <Segmented options={[{ value: 'default', label: 'default 4px' }, { value: 'pill', label: 'pill 胶囊' }]} value={shape} onChange={setShape} />
          </Field>
          <Field label="可清空">
            <Segmented options={[{ value: 'on', label: '开启' }, { value: 'off', label: '关闭' }]} value={clearable} onChange={setClearable} />
          </Field>
          <div className="mx-auto w-full max-w-[420px]">
            <AutoComplete label="商品型号" options={PRODUCTS} shape={shape} clearable={clearable === 'on'} placeholder="输入型号或名称" onSelect={(value) => setPicked(value)} />
          </div>
          <p className="text-center text-[12.5px] text-[var(--muted)]" aria-live="polite">
            {picked ? `已选择：${picked}` : '尚未选择'}
          </p>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* -------------------------------- InputTag ------------------------------- */

const INPUT_TAG_API: ApiRow[] = [
  { name: 'value / defaultValue', type: 'string[]', def: '[]', desc: '受控 / 非受控标签列表' },
  { name: 'onChange', type: '(tags: string[]) => void', desc: '标签增删时触发' },
  { name: 'placeholder', type: 'string', def: '"输入后按 Enter 添加"', desc: '无标签时的占位文字' },
  { name: 'label', type: 'string', desc: '字段标签' },
  { name: 'maxTags', type: 'number', desc: '标签上限，超出忽略' },
  { name: 'allowDuplicate', type: 'boolean', def: 'false', desc: '允许重复标签' },
  { name: 'clearable', type: 'boolean', def: 'false', desc: '显示一键清空按钮' },
  { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用字段与标签删除' },
  { name: 'readOnly', type: 'boolean', def: 'false', desc: '只读，标签不可删且底色置灰' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", def: '"md"', desc: '字段高度与标签尺寸' },
  { name: 'status', type: "'default' | 'error' | 'success'", def: '"default"', desc: '描边与提示文字状态色' },
  { name: 'helperText', type: 'string', desc: '字段下方的辅助 / 错误提示' },
  { name: 'className / style', type: 'string / CSSProperties', desc: '应用至根容器' },
];

const INPUT_TAG_CODE = `import { InputTag } from '@/components/merach-ui';

<InputTag
  label="商品卖点"
  defaultValue={['家用', '静音']}
  maxTags={6}
  clearable
  status={overLimit ? 'error' : 'default'}
  helperText="Enter 或逗号提交，最多 6 个"
  onChange={(tags) => saveTags(tags)}
/>`;

const InputTagDoc: React.FC = () => {
  const [tags, setTags] = useState(['家用', '静音', '折叠']);
  const [status, setStatus] = useState<'default' | 'error' | 'success'>('default');
  const helperText =
    status === 'error' ? '最多 6 个标签，请先删除部分卖点' : status === 'success' ? '卖点已同步至商品页' : 'Enter 或逗号提交，Backspace 删除最后一项';
  return (
    <DocShell
      intro="标签输入框：4px 圆角多值字段，Enter / 逗号提交标签，空字段 Backspace 删除末项；支持上限、去重、只读与状态色。"
      evolution="沿用 AntD Select mode='tags' 的 value / maxTagCount 语义并独立为 InputTag，标签复用 Merach Tag 并随尺寸自动缩放。"
      api={INPUT_TAG_API}
      code={INPUT_TAG_CODE}
    >
      <Section title="商品卖点录入" note="最多 6 个；重复标签会被静默忽略。">
        <Preview column>
          <Field label="状态">
            <Segmented options={[{ value: 'default', label: 'default' }, { value: 'error', label: 'error' }, { value: 'success', label: 'success' }]} value={status} onChange={setStatus} />
          </Field>
          <div className="mx-auto w-full max-w-[420px]">
            <InputTag label="商品卖点" value={tags} onChange={setTags} maxTags={6} clearable status={status} helperText={helperText} placeholder="输入卖点后按 Enter" />
          </div>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Upload -------------------------------- */

const DEMO_FILES: MerachUploadFile[] = [
  { uid: 'demo-1', name: 'MR-517-主图.png', size: 1864288, type: 'image/png', url: TREADMILL, status: 'ready', percent: 100 },
  { uid: 'demo-2', name: 'MR-517-说明书.pdf', size: 12582912, type: 'application/pdf', status: 'error', error: '超过 10MB 大小限制' },
];

const UPLOAD_API: ApiRow[] = [
  { name: 'fileList / defaultFileList', type: 'MerachUploadFile[]', def: '[]', desc: '受控 / 非受控文件列表' },
  { name: 'onChange', type: '(fileList: MerachUploadFile[]) => void', desc: '列表变化时触发' },
  { name: 'onUpload', type: '(file: File) => Promise<string | void> | string | void', desc: '自定义上传；resolve 为 ready（可返回预览地址），reject 为 error；缺省模拟进度' },
  { name: 'accept', type: 'string', desc: 'MIME 或扩展名，如 "image/*,.pdf"' },
  { name: 'multiple', type: 'boolean', def: 'false', desc: '允许一次选择多个文件' },
  { name: 'maxCount', type: 'number', desc: '文件数上限，达到后隐藏拖拽区' },
  { name: 'maxSizeMB', type: 'number', desc: '单文件大小上限（MB），超出标记 error' },
  { name: 'listType', type: "'list' | 'picture-card'", def: '"list"', desc: '行列表 / 图片卡片网格' },
  { name: 'disabled', type: 'boolean', def: 'false', desc: '禁用选择、拖放与删除' },
  { name: 'hint', type: 'string', desc: '拖拽区标题下的补充说明' },
  { name: 'MerachUploadFile', type: '{ uid, name, size, type?, url?, status, percent?, error? }', desc: 'status: "uploading" | "ready" | "error"' },
  { name: 'className / style', type: 'string / CSSProperties', desc: '应用至根容器' },
];

const UPLOAD_CODE = `import { Upload } from '@/components/merach-ui';

<Upload
  accept="image/*,.pdf"
  multiple
  maxCount={4}
  maxSizeMB={10}
  hint="用于商品详情页素材"
  onUpload={async (file) => {
    const { url } = await oss.put(\`products/\${file.name}\`, file);
    return url; // 返回预览地址，状态置为 ready
  }}
/>`;

const UploadDoc: React.FC = () => {
  const [listType, setListType] = useState<'list' | 'picture-card'>('list');
  return (
    <DocShell
      intro="上传：6px 虚线拖拽区，拖入时星河蓝描边高亮；支持点击、拖放、多选、大小 / 数量限制与状态徽标，未提供 onUpload 时自动模拟进度。"
      evolution="保留 AntD Upload 的 fileList / accept / multiple / maxCount / listType 语义并收敛为 onUpload，图片自动生成 objectURL 缩略图。"
      api={UPLOAD_API}
      code={UPLOAD_CODE}
    >
      <Section title="商品素材上传" note="可直接拖入本地文件体验；超过 10MB 的文件会以失败状态列出。">
        <Preview column>
          <Field label="列表形态">
            <Segmented options={[{ value: 'list', label: 'list 行列表' }, { value: 'picture-card', label: 'picture-card 卡片' }]} value={listType} onChange={setListType} />
          </Field>
          <div className="mx-auto w-full max-w-[560px]">
            <Upload defaultFileList={DEMO_FILES} accept="image/*,.pdf" multiple maxCount={4} maxSizeMB={10} listType={listType} hint="用于商品详情页素材" />
          </div>
        </Preview>
      </Section>
    </DocShell>
  );
};

/* --------------------------------- Index --------------------------------- */

export const DOCS_MEDIA_INPUT: Record<'image' | 'watermark' | 'search' | 'autocomplete' | 'input-tag' | 'upload', React.FC> = {
  image: ImageDoc,
  watermark: WatermarkDoc,
  search: SearchDoc,
  autocomplete: AutoCompleteDoc,
  'input-tag': InputTagDoc,
  upload: UploadDoc,
};
