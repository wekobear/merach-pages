# Merach Design System

Merach 官网设计规范、63 个公开 React Web 组件和交互式文档。组件按 Atoms、Molecules、Organisms 三层组织，使用 React、TypeScript、Vite 和 Tailwind CSS。

## 本地运行

需要 Node.js 20.19+（20.x）或 22.12+。按锁文件安装依赖。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动文档站，默认端口 5178 |
| `npm run typecheck` | 检查 TypeScript 类型和未使用声明 |
| `npm run build` | 通过类型检查后构建至 `dist/` |
| `npm run preview` | 预览生产构建 |

## 目录

| 路径 | 内容 |
| --- | --- |
| `src/components/merach-ui/` | 组件、类型与公开入口 `index.ts` |
| `src/components/` | 组件文档、设计规范和文档站页面模块 |
| `src/data/navigation.ts` | 原子设计目录、审核状态和「Copy for LLM」入口 |
| `src/index.css` | 主题、首页设计 token 和交互样式 |
| [DESIGN_SYSTEM_SPEC.md](DESIGN_SYSTEM_SPEC.md) | 官网设计规范 |
| `public/assets/` | Merach 品牌素材 |

## 组件调用

```tsx
import { Button, Card } from '@/components/merach-ui';

export function TrainingCard() {
  return (
    <Card title="训练计划" footer={<Button>继续训练</Button>}>
      查看本周进度
    </Card>
  );
}
```

默认按钮、输入框和标签为 4px 圆角，卡片与 Alert 为 6px，Dialog 为 16px，胶囊输入与 Toast 为 200px。星河蓝 `#14C3FF` 在实底上配黑字，浅色表面上的品牌正文使用 `#0077A8`。使用现有变体、插槽和 token 组合页面。

[llms.txt](llms.txt) 是组件调用速查，也是应用内「Copy for LLM」复制的内容。完整 props、默认值、约束和示例见 [manifest.json](src/components/merach-ui/manifest.json)，实现与类型可从组件源文件核对。
