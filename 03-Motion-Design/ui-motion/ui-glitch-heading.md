# 故障标题 · Glitch Heading

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-glitch-heading`
- 工作台别名：`ui-glitch-heading`
- 口令别名：故障标题、故障字、glitch heading、赛博朋克标题、撕裂字
- 类别：文字
- 触发：每 3.2 秒一次短促爆发
- 来源：CYBR//UI（MIT）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 故障标题

## 长什么样

标题每 3.2 秒撕裂成红青两色错位切片，短促爆发而非持续闪烁；赛博朋克风。

标题主体为白色，每隔 3.2 秒出现约 300ms 的红/青错位切片，切片只覆盖局部行高，随后恢复。

## 什么时候用

赛博朋克与故障艺术主视觉、活动页标题、视频里的信号中断画面。

## 什么时候别用

需要严肃可信的金融/医疗正文；同一屏不要超过一个故障元素。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `text` | 文案 | text | SIGNAL LOST | — | 建议 2–3 个英文单词或 4–8 个汉字，太长切片不明显。 |
| `size` | 字号 | range | 96 | 40–170 px | 字号 |
| `color` | 文字色 | color | #f8f9fa | — | 文字色 |

## 实现要点

两份 aria-hidden 副本叠在主体上，用 clip-path 切条带 + translate 抖动；动画只在 no-preference 下运行。

## 给 AI 的调用说法

- “用动效库里「故障标题」，文案换成 ____，主色 `#f8f9fa`。”
- “用 `ui-glitch-heading`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/glitch-heading.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

闪烁频率低于每秒 3 次；减少动态时完全静止，只留纯文字。

## 已知限制

- 暂无额外限制。
