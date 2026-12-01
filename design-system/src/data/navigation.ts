import llmPromptMarkdown from '../../llms.txt?raw';

export type ItemStatus = 'done' | 'review' | 'documented' | 'in-progress' | 'todo';

export type LayerId =
  | 'getting-started'
  | 'atoms'
  | 'molecules'
  | 'organisms'
  | 'templates'
  | 'pages';

export type Platform = 'web' | 'native';

export type AccentKey = 'default' | 'sky' | 'lavender' | 'mint' | 'rose' | 'mono';

export interface AccentPreset {
  key: AccentKey;
  label: string;
  color: string;
  ring: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { key: 'default', label: 'Default 蓝', color: '#006FEE', ring: 'rgba(0,111,238,0.28)' },
  { key: 'sky', label: 'Sky 天青', color: '#0284C7', ring: 'rgba(2,132,199,0.28)' },
  { key: 'lavender', label: 'Lavender 薰衣草', color: '#7828C8', ring: 'rgba(120,40,200,0.28)' },
  { key: 'mint', label: 'Mint 薄荷绿', color: '#17C964', ring: 'rgba(23,201,100,0.28)' },
  { key: 'rose', label: 'Rose 玫瑰红', color: '#F31260', ring: 'rgba(243,18,96,0.28)' },
  { key: 'mono', label: 'Mono 极简黑', color: '#18181B', ring: 'rgba(24,24,27,0.25)' },
];

export interface SidebarItem {
  id: string;
  label: string;
  enName?: string;
  cnName?: string;
  description?: string;
  icon?: string;
  layer: LayerId;
  subGroup?: string;
  status?: ItemStatus;
  figmaNodeId?: string;
  figmaUrl?: string;
  interactiveDemo?:
    | 'logo'
    | 'colors'
    | 'typography'
    | 'layout'
    | 'radius'
    | 'effects'
    | 'tokens'
    | 'accordion'
    | 'image' | 'watermark'
    | 'button' | 'link' | 'empty'
    | 'input' | 'input-number' | 'search' | 'autocomplete' | 'input-tag' | 'upload'
    | 'switch' | 'radio' | 'checkbox' | 'rate' | 'slider'
    | 'dropdown' | 'select' | 'cascader' | 'timepicker' | 'datepicker' | 'colorpicker' | 'treeselect'
    | 'avatar' | 'badge' | 'tag' | 'progress' | 'price'
    | 'tabs' | 'breadcrumb' | 'steps' | 'anchor' | 'pagination'
    | 'dialog' | 'message' | 'notification' | 'popover' | 'tooltip' | 'alert' | 'popconfirm' | 'drawer' | 'result' | 'skeleton'
    | 'menu' | 'pageheader' | 'form' | 'transfer' | 'card' | 'table' | 'list' | 'descriptions'
    | 'collapse' | 'comment' | 'carousel' | 'timeline' | 'tree' | 'calendar' | 'product-card';
}

export interface SidebarSubGroup {
  id: string;
  title: string;
  defaultOpen?: boolean;
  items: SidebarItem[];
}

export interface SidebarGroup {
  id: LayerId;
  title: string;
  subtitle?: string;
  items?: SidebarItem[];
  subGroups?: SidebarSubGroup[];
}

export const FIGMA_BASE_URL =
  'https://www.figma.com/design/ICXusNGlhn3qUZk3WOcxEd/Merach-Design-System?node-id=';

export function getFigmaUrl(nodeId?: string, customUrl?: string): string {
  if (customUrl) return customUrl;
  return `${FIGMA_BASE_URL}${nodeId || '1-3'}`;
}

export const MERACH_SIDEBAR: SidebarGroup[] = [
  {
    id: 'getting-started',
    title: '快速开始',
    items: [
      { id: 'intro', label: '介绍', icon: 'book', layer: 'getting-started' },
      { id: 'quick-start', label: '快速开始', icon: 'rocket', layer: 'getting-started' },
      { id: 'components', label: '组件', icon: 'grid', layer: 'getting-started' },
      { id: 'design-principles', label: '设计原则', icon: 'layout', layer: 'getting-started' },
    ],
  },
  {
    id: 'atoms',
    title: '原子层 Atoms',
    subtitle: '全局样式与基础元素',
    items: [
      {
        id: 'atom-logo',
        label: 'Logo 品牌标识',
        enName: 'Logo',
        cnName: '品牌标识',
        icon: 'badge',
        layer: 'atoms',
        status: 'done',
        figmaNodeId: '353-2',
        figmaUrl: 'https://www.figma.com/design/GAiHYmyJlpXesnb53zE737/MARECH-%E8%AE%BE%E8%AE%A1%E8%A7%84%E8%8C%83?node-id=353-2',
        interactiveDemo: 'logo',
        description: 'Merach 官方终版品牌标识规范，涵盖中英文标准字、图形标、App 多形态图标、国家体育总局训练局联名标与 M 辅助图形。',
      },
      {
        id: 'atom-colors',
        label: 'Colors 颜色',
        enName: 'Colors',
        cnName: '颜色',
        icon: 'palette',
        layer: 'atoms',
        status: 'done',
        figmaNodeId: '1-2',
        figmaUrl: 'https://www.figma.com/design/GAiHYmyJlpXesnb53zE737/MARECH-%E8%AE%BE%E8%AE%A1%E8%A7%84%E8%8C%83?node-id=1-2',
        interactiveDemo: 'colors',
        description: 'Merach 官方品牌色谱（11 阶无彩色与星河蓝/科技光）、画面色彩比例规范（≤6% / ≤30% / ≤3%）及 5 大运动性能辅助色。',
      },
      {
        id: 'atom-typography',
        label: 'Typography 字体',
        enName: 'Typography',
        cnName: '字体',
        icon: 'type',
        layer: 'atoms',
        status: 'done',
        figmaNodeId: '1-34335',
        interactiveDemo: 'typography',
        description: '全端采用开源无衬线字体 Inter（OFL 1.1 免费商用），定义 5 档字重、9 阶字号标尺、负字距标题规则及运动数据等宽数字规范。',
      },
      { id: 'atom-layout', label: 'Layout 布局', enName: 'Layout', cnName: '布局 / 栅栏 / 断点 / 间距', icon: 'columns', layer: 'atoms', status: 'review', figmaNodeId: '1-36530', interactiveDemo: 'layout', description: '对齐官网首页 DESIGN_SPEC_V1：1280–1920px 流式布局引擎、五档断点、1600px 安全宽与 clamp() 间距节奏。' },
      { id: 'atom-radius', label: 'Radius 圆角', enName: 'Radius', cnName: '圆角', icon: 'corner', layer: 'atoms', status: 'review', figmaNodeId: '1-64289', interactiveDemo: 'radius', description: '对齐官网首页约束：4px 按钮/控件、6px 主展台与卡片、16px 强浮层弹窗、200px/50% 胶囊搜索与 Toast。' },
      { id: 'atom-icon', label: 'Icon 图标', enName: 'Icon', cnName: '图标', icon: 'shapes', layer: 'atoms', status: 'documented', figmaNodeId: '1-168953', description: '线性与面性图标栅格、描边粗细与尺寸规范。' },
      { id: 'atom-effects', label: 'Effects 效果', enName: 'Effects', cnName: '效果样式（投影/模糊等）', icon: 'sparkles', layer: 'atoms', status: 'review', figmaNodeId: '1-329211', interactiveDemo: 'effects', description: '对齐官网首页：悬停 -3px 抬升阴影、16px 模态强投影、吸顶毛玻璃 blur(12px)、Z-Index 四层栈与动效曲线。' },
      { id: 'atom-material', label: 'Material 物料规范', enName: 'Material', cnName: '物料规范', icon: 'layers', layer: 'atoms', status: 'documented', figmaNodeId: '2-46794', description: '品牌视觉物料比例、裁切安全区与导出标准。' },
      { id: 'atom-image', label: 'Image 图片', enName: 'Image', cnName: '图片', icon: 'image', layer: 'atoms', status: 'review', figmaNodeId: '7-583353', interactiveDemo: 'image', description: '图片占位、加载过渡、裁剪比例、错误处理与灯箱放大预览规范。' },
      { id: 'atom-watermark', label: 'Watermark 水印', enName: 'Watermark', cnName: '水印', icon: 'shield', layer: 'atoms', status: 'review', figmaNodeId: '7-596770', interactiveDemo: 'watermark', description: '品牌保护 SVG 平铺水印的密度、角度、透明度与深浅自适应标准。' },
    ],
  },
  {
    id: 'molecules',
    title: '分子层 Molecules',
    subtitle: '基础交互控件',
    subGroups: [
      {
        id: 'mol-general',
        title: '通用按钮',
        defaultOpen: true,
        items: [
          { id: 'mol-button', label: 'Button 按钮', enName: 'Button', cnName: '按钮', layer: 'molecules', subGroup: '通用按钮', status: 'review', figmaNodeId: '2-186726', interactiveDemo: 'button', description: '主按钮、次按钮、柔和态与幽灵按钮的尺寸、状态及触控反馈规范。' },
          { id: 'mol-link', label: 'Link 超链接', enName: 'Link', cnName: '超链接', layer: 'molecules', subGroup: '通用按钮', status: 'review', figmaNodeId: '4-395013', interactiveDemo: 'link', description: '文本内嵌与独立跳转链接的悬停、访问态与外链图标规范。' },
          { id: 'mol-empty', label: 'Empty 空状态', enName: 'Empty', cnName: '空状态', layer: 'molecules', subGroup: '通用按钮', status: 'review', figmaNodeId: '7-583112', interactiveDemo: 'empty', description: '无数据、搜索为空或初始引导场景的占位展示。' },
        ],
      },
      {
        id: 'mol-input',
        title: '输入类',
        defaultOpen: true,
        items: [
          { id: 'mol-input-field', label: 'Input 输入框', enName: 'Input', cnName: '输入框', layer: 'molecules', subGroup: '输入类', status: 'review', figmaNodeId: '7-559356', interactiveDemo: 'input', description: '单行文本输入框、前缀/后缀插槽及校验反馈态。' },
          { id: 'mol-input-number', label: 'InputNumber 数字输入框', enName: 'InputNumber', cnName: '数字输入框', layer: 'molecules', subGroup: '输入类', status: 'review', figmaNodeId: '7-566484', interactiveDemo: 'input-number', description: '支持步进增减与范围限制的数值输入控件。' },
          { id: 'mol-search', label: 'Search 搜索', enName: 'Search', cnName: '搜索', layer: 'molecules', subGroup: '输入类', status: 'review', figmaNodeId: '7-566952', interactiveDemo: 'search', description: '对齐官网 200px 暖白胶囊搜索栏，支持清除、快捷键提示与热词推荐标签。' },
          { id: 'mol-autocomplete', label: 'AutoComplete 自动补全', enName: 'AutoComplete', cnName: '自动补全', layer: 'molecules', subGroup: '输入类', status: 'review', figmaNodeId: '7-558458', interactiveDemo: 'autocomplete', description: '根据输入关键词动态联想候选项并高亮匹配子串的键盘无障碍输入框。' },
          { id: 'mol-input-tag', label: 'InputTag 标签输入框', enName: 'InputTag', cnName: '标签输入框', layer: 'molecules', subGroup: '输入类', status: 'review', figmaNodeId: '7-559357', interactiveDemo: 'input-tag', description: '支持回车/逗号录入、回删、去重与上限控制的 4px 复合标签输入框。' },
          { id: 'mol-upload', label: 'Upload 上传', enName: 'Upload', cnName: '上传', layer: 'molecules', subGroup: '输入类', status: 'review', figmaNodeId: '7-566959', interactiveDemo: 'upload', description: '点击与拖拽上传、图片卡片/列表双视图、进度条与文件大小限制。' },
        ],
      },
      {
        id: 'mol-selection',
        title: '选择类',
        defaultOpen: false,
        items: [
          { id: 'mol-checkbox', label: 'Checkbox 复选框', enName: 'Checkbox', cnName: '复选框', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-558460', interactiveDemo: 'checkbox' },
          { id: 'mol-radio', label: 'Radio 单选框', enName: 'Radio', cnName: '单选框', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566485', interactiveDemo: 'radio' },
          { id: 'mol-dropdown', label: 'Dropdown 下拉菜单', enName: 'Dropdown', cnName: '下拉菜单', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-542244', interactiveDemo: 'dropdown' },
          { id: 'mol-select', label: 'Select 选择器', enName: 'Select', cnName: '选择器', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566953', interactiveDemo: 'select' },
          { id: 'mol-cascader', label: 'Cascader 级联选择器', enName: 'Cascader', cnName: '级联选择器', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-558459', interactiveDemo: 'cascader' },
          { id: 'mol-timepicker', label: 'TimePicker 时间选择器', enName: 'TimePicker', cnName: '时间选择器', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566956', interactiveDemo: 'timepicker' },
          { id: 'mol-datepicker', label: 'DatePicker 日期选择器', enName: 'DatePicker', cnName: '日期选择器', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-559354', interactiveDemo: 'datepicker' },
          { id: 'mol-switch', label: 'Switch 开关', enName: 'Switch', cnName: '开关', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566955', interactiveDemo: 'switch' },
          { id: 'mol-colorpicker', label: 'ColorPicker 颜色选择器', enName: 'ColorPicker', cnName: '颜色选择器', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-559353', interactiveDemo: 'colorpicker' },
          { id: 'mol-rate', label: 'Rate 评分', enName: 'Rate', cnName: '评分', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566951', interactiveDemo: 'rate' },
          { id: 'mol-slider', label: 'Slider 滑块', enName: 'Slider', cnName: '滑块', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566954', interactiveDemo: 'slider' },
          { id: 'mol-treeselect', label: 'TreeSelect 树选择', enName: 'TreeSelect', cnName: '树选择', layer: 'molecules', subGroup: '选择类', status: 'review', figmaNodeId: '7-566958', interactiveDemo: 'treeselect' },
        ],
      },
      {
        id: 'mol-data-display',
        title: '数据展示',
        defaultOpen: false,
        items: [
          { id: 'mol-avatar', label: 'Avatar 头像', enName: 'Avatar', cnName: '头像', layer: 'molecules', subGroup: '数据展示', status: 'review', figmaNodeId: '7-566961', interactiveDemo: 'avatar' },
          { id: 'mol-badge', label: 'Badge 徽标', enName: 'Badge', cnName: '徽标', layer: 'molecules', subGroup: '数据展示', status: 'review', figmaNodeId: '7-566962', interactiveDemo: 'badge' },
          { id: 'mol-medal', label: 'Badge 奖章', enName: 'Badge (Medal)', cnName: '奖章', layer: 'molecules', subGroup: '数据展示', status: 'documented', figmaNodeId: '6-135480' },
          { id: 'mol-tag', label: 'Tag 标签', enName: 'Tag', cnName: '标签', layer: 'molecules', subGroup: '数据展示', status: 'review', figmaNodeId: '7-595586', interactiveDemo: 'tag' },
          { id: 'mol-progress', label: 'Progress 进度条', enName: 'Progress', cnName: '进度条', layer: 'molecules', subGroup: '数据展示', status: 'review', figmaNodeId: '7-611616', interactiveDemo: 'progress' },
          { id: 'mol-price-label', label: 'Price Label 价格标签', enName: 'Price Label', cnName: '价格标签', layer: 'molecules', subGroup: '数据展示', status: 'review', figmaNodeId: '7-583356', interactiveDemo: 'price', description: '电商商品现价、划线价与折扣促销价格组合规范。' },
        ],
      },
      {
        id: 'mol-navigation',
        title: '局部导航',
        defaultOpen: false,
        items: [
          { id: 'mol-tabs', label: 'Tabs 选项卡', enName: 'Tabs', cnName: '选项卡', layer: 'molecules', subGroup: '局部导航', status: 'review', figmaNodeId: '7-557160', interactiveDemo: 'tabs' },
          { id: 'mol-breadcrumb', label: 'Breadcrumb 面包屑', enName: 'Breadcrumb', cnName: '面包屑', layer: 'molecules', subGroup: '局部导航', status: 'review', figmaNodeId: '7-542243', interactiveDemo: 'breadcrumb' },
          { id: 'mol-steps', label: 'Steps 步骤条', enName: 'Steps', cnName: '步骤条', layer: 'molecules', subGroup: '局部导航', status: 'review', figmaNodeId: '7-557159', interactiveDemo: 'steps' },
          { id: 'mol-anchor', label: 'Anchor 锚点', enName: 'Anchor', cnName: '锚点', layer: 'molecules', subGroup: '局部导航', status: 'review', figmaNodeId: '7-542242', interactiveDemo: 'anchor' },
          { id: 'mol-pagination', label: 'Pagination 分页', enName: 'Pagination', cnName: '分页', layer: 'molecules', subGroup: '局部导航', status: 'review', figmaNodeId: '7-557158', interactiveDemo: 'pagination' },
        ],
      },
      {
        id: 'mol-feedback',
        title: '通知反馈',
        defaultOpen: false,
        items: [
          { id: 'mol-dialog', label: 'Dialog 弹窗', enName: 'Dialog', cnName: '弹窗', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-596773', interactiveDemo: 'dialog' },
          { id: 'mol-message', label: 'Message 全局提示', enName: 'Message', cnName: '全局提示', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-611613', interactiveDemo: 'message' },
          { id: 'mol-notification', label: 'Notification 消息通知框', enName: 'Notification', cnName: '消息通知框', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-611614', interactiveDemo: 'notification' },
          { id: 'mol-popover', label: 'Popover 气泡卡片', enName: 'Popover', cnName: '气泡卡片', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-583355', interactiveDemo: 'popover' },
          { id: 'mol-tooltip', label: 'Tooltip 文字提示', enName: 'Tooltip', cnName: '文字提示', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-595588', interactiveDemo: 'tooltip' },
          { id: 'mol-alert', label: 'Alert 警告', enName: 'Alert', cnName: '警告', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-596772', interactiveDemo: 'alert' },
          { id: 'mol-popconfirm', label: 'Popconfirm 气泡确认框', enName: 'Popconfirm', cnName: '气泡确认框', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-611615', interactiveDemo: 'popconfirm' },
          { id: 'mol-drawer', label: 'Drawer 抽屉', enName: 'Drawer', cnName: '抽屉', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-611612', interactiveDemo: 'drawer' },
          { id: 'mol-result', label: 'Result 结果', enName: 'Result', cnName: '结果', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-611617', interactiveDemo: 'result' },
          { id: 'mol-skeleton', label: 'Skeleton 骨架屏', enName: 'Skeleton', cnName: '骨架屏', layer: 'molecules', subGroup: '通知反馈', status: 'review', figmaNodeId: '7-611618', interactiveDemo: 'skeleton' },
        ],
      },
    ],
  },
  {
    id: 'organisms',
    title: '组织层 Organisms',
    subtitle: '复合组件与业务区块',
    subGroups: [
      {
        id: 'org-composite',
        title: '通用复合组件',
        defaultOpen: false,
        items: [
          { id: 'org-menu', label: 'Menu 导航菜单', enName: 'Menu', cnName: '导航菜单', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-557156', interactiveDemo: 'menu' },
          { id: 'org-pageheader', label: 'PageHeader 页头', enName: 'PageHeader', cnName: '页头', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-557157', interactiveDemo: 'pageheader' },
          { id: 'org-footer', label: 'Footer 页脚', enName: 'Footer', cnName: '页脚', layer: 'organisms', subGroup: '通用复合组件', status: 'documented', figmaNodeId: '6-135479' },
          { id: 'org-form', label: 'Form 表单', enName: 'Form', cnName: '表单', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-559355', interactiveDemo: 'form' },
          { id: 'org-transfer', label: 'Transfer 数据穿梭框', enName: 'Transfer', cnName: '数据穿梭框', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-566957', interactiveDemo: 'transfer' },
          { id: 'org-card', label: 'Card 卡片', enName: 'Card', cnName: '卡片', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-566964', interactiveDemo: 'card' },
          { id: 'org-table', label: 'Table 表格', enName: 'Table', cnName: '表格', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-592869', interactiveDemo: 'table' },
          { id: 'org-list', label: 'List 列表', enName: 'List', cnName: '列表', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-583354', interactiveDemo: 'list' },
          { id: 'org-descriptions', label: 'Descriptions 描述列表', enName: 'Descriptions', cnName: '描述列表', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-583111', interactiveDemo: 'descriptions' },
          { id: 'org-collapse', label: 'Collapse 折叠面板', enName: 'Collapse', cnName: '折叠面板', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-583109', interactiveDemo: 'collapse' },
          { id: 'org-comment', label: 'Comment 评论', enName: 'Comment', cnName: '评论', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-583110', interactiveDemo: 'comment' },
          { id: 'org-carousel', label: 'Carousel 图片轮播', enName: 'Carousel', cnName: '图片轮播', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-583108', interactiveDemo: 'carousel' },
          { id: 'org-timeline', label: 'Timeline 时间轴', enName: 'Timeline', cnName: '时间轴', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-595587', interactiveDemo: 'timeline' },
          { id: 'org-tree', label: 'Tree 树结构', enName: 'Tree', cnName: '树结构', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-596769', interactiveDemo: 'tree' },
          { id: 'org-calendar', label: 'Calendar 日历', enName: 'Calendar', cnName: '日历', layer: 'organisms', subGroup: '通用复合组件', status: 'review', figmaNodeId: '7-566963', interactiveDemo: 'calendar' },
          { id: 'org-cascade', label: 'Cascade 瀑布流', enName: 'Cascade', cnName: '瀑布流', layer: 'organisms', subGroup: '通用复合组件', status: 'documented', figmaNodeId: '6-135478' },
        ],
      },
      {
        id: 'org-business',
        title: '业务区块',
        defaultOpen: true,
        items: [
          { id: 'org-banner-fixed', label: 'Banner 首屏固定高度', enName: 'Banner Fixed Height', cnName: 'Banner 首屏固定高度', layer: 'organisms', subGroup: '业务区块', status: 'documented', figmaNodeId: '6-125247', description: '官网首页非全屏方案与视频物料规范。' },
          { id: 'org-banner-video', label: 'Banner 首页视频', enName: 'Hero Video Banner', cnName: '【Asset 官网物料】banner 首页视频', layer: 'organisms', subGroup: '业务区块', status: 'documented', figmaNodeId: '6-146049', description: '官网首屏视频 Banner 区块。' },
          { id: 'org-banner-image', label: 'Banner 首页图片', enName: 'Mall Image Banner', cnName: '【Asset 商城物料】banner 首页图片', layer: 'organisms', subGroup: '业务区块', status: 'documented', figmaNodeId: '6-149417', description: '商城首屏图片 Banner 区块。' },
          { id: 'org-product-card', label: 'Product 产品卡片', enName: 'Product Card', cnName: '【Asset 官网物料】Product 产品卡片', layer: 'organisms', subGroup: '业务区块', status: 'review', figmaNodeId: '6-205762', interactiveDemo: 'product-card', description: 'PC / Pad / MO 多端产品卡片区块。' },
          { id: 'org-brand-hub', label: 'Brand 品牌聚合', enName: 'Brand Hub', cnName: '【Asset 官网物料】Brand 品牌聚合', layer: 'organisms', subGroup: '业务区块', status: 'documented', figmaNodeId: '6-214129', description: 'PC / MO 品牌聚合模块。' },
          { id: 'org-accessory', label: 'Accessory 配件购买', enName: 'Accessory', cnName: '配件购买业务区块', layer: 'organisms', subGroup: '业务区块', status: 'documented', figmaNodeId: '6-67548', description: '配件购买业务区块与加购组合模块。' },
        ],
      },
    ],
  },
  {
    id: 'templates',
    title: '模板层 Templates',
    subtitle: '业务组件与页面模板',
    items: [
      { id: 'tpl-teaser', label: 'Teaser 预热活动模版', enName: 'Teaser Template', cnName: '预热活动模版', icon: 'template', layer: 'templates', status: 'documented', figmaNodeId: '6-82705', description: '预热活动组件与移动端订阅模板。' },
      { id: 'tpl-edm', label: 'EDM 电子邮件行销', enName: 'EDM Template', cnName: '电子邮件行销模板', icon: 'mail', layer: 'templates', status: 'documented', figmaNodeId: '6-58913', description: 'EDM 营销邮件通用模板框架。' },
      { id: 'tpl-homepage', label: 'Home page 首页物料', enName: 'Home Page Template', cnName: '官网首页物料模板', icon: 'layout', layer: 'templates', status: 'documented', figmaNodeId: '6-177759', description: 'PC / Pad / MO 官网首页物料排版模板。' },
    ],
  },
  {
    id: 'pages',
    title: '页面层 Pages',
    subtitle: '完整品牌落地页',
    items: [
      { id: 'page-campaign', label: 'Campaign 落地页', enName: 'Campaign Page', cnName: 'Campaign 落地页', icon: 'file', layer: 'pages', status: 'documented', figmaNodeId: '6-86282', description: '完整活动落地页（含 KV、倒计时、多语言文案组件）。' },
      { id: 'page-edm', label: 'EDM 邮件', enName: 'EDM Page', cnName: 'EDM 邮件完整稿', icon: 'mail', layer: 'pages', status: 'documented', figmaNodeId: '6-218832', description: '完整 EDM 邮件设计稿、页面延展与交互状态。' },
    ],
  },
];

export const LAYER_LABELS: Record<LayerId, string> = {
  'getting-started': '快速开始',
  atoms: '原子层 Atoms',
  molecules: '分子层 Molecules',
  organisms: '组织层 Organisms',
  templates: '模板层 Templates',
  pages: '页面层 Pages',
};

export const ALL_SIDEBAR_ITEMS: SidebarItem[] = MERACH_SIDEBAR.flatMap((group) => [
  ...(group.items || []),
  ...(group.subGroups ? group.subGroups.flatMap((sg) => sg.items) : []),
]);

export const CATALOG_ITEMS: SidebarItem[] = ALL_SIDEBAR_ITEMS.filter(
  (item) => item.layer !== 'getting-started'
);

export const ITEM_BY_ID: Record<string, SidebarItem> = Object.fromEntries(
  ALL_SIDEBAR_ITEMS.map((item) => [item.id, item])
);

export const INTRO_TOC = [
  { id: 'why-merach-ds', label: '为什么构建 Merach Design System？' },
  { id: 'evolving-system', label: '面向演进的设计系统，而非零散拼贴' },
  { id: 'atomic-architecture', label: '原子设计五层体系' },
  { id: 'faq', label: '常见问题' },
  { id: 'resources', label: '设计协作与资源' },
];

export const LLM_PROMPT_MARKDOWN = llmPromptMarkdown;
