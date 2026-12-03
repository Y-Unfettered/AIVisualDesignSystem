# 数据雨 · Data Rain

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-data-rain`
- 工作台别名：`ui-data-rain`
- 口令别名：数据雨、字符雨、matrix、代码雨、黑客背景
- 类别：背景
- 触发：循环
- 来源：CYBR//UI（MIT）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/background.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 数据雨

## 长什么样

字符列垂直下落，其中一列用强调色；纯装饰，屏幕阅读器完全跳过。

二十多列等宽字符从顶部匀速下落，亮度分层，其中一列用强调色；底部渐隐进背景。

## 什么时候用

赛博/安全主题、AI 终端风首屏。

## 什么时候别用

正文背景、浅色页面；会显著降低可读性。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `title` | 主标题 | text | 信号正在写入 | — | 主标题 |
| `subtitle` | 副标题 | text | 雨是背景，标题必须完全不透明。 | — | 副标题 |
| `columns` | 字符列数 | range | 26 | 8–48 | 字符列数，和容器宽度一起决定密度。 |
| `signal` | 强调列位置 | range | 9 | 0–40 | 哪一列用强调色，换位置可以避开标题。 |
| `titleColor` | 标题色 | color | #f8f9fa | — | 标题色 |

## 实现要点

按列生成等宽字符，CSS 动画 translateY 循环；其中一列用强调色，其余降低透明度。

## 给 AI 的调用说法

- “用动效库里「数据雨」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-data-rain`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/data-rain.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

整体 aria-hidden；减少动态时字符停在顶部。

## 已知限制

- 暂无额外限制。
