# 星轨描边 · Star Border

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-star-border`
- 工作台别名：`ui-star-border`
- 口令别名：星轨描边、星点边框、star border、跑马边框、流光按钮
- 类别：卡片与按钮
- 触发：自动循环 + 悬停增亮
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 星轨描边

## 长什么样

一条带星点的光轨沿按钮边框循环跑动，悬停时变亮；适合主行动按钮。

按钮边框上有一段带星点的光轨沿边循环跑动，其余边框保持暗色；悬停时整圈变亮。

## 什么时候用

主 CTA、订阅按钮、卡片外框；一个页面最多一个。

## 什么时候别用

小尺寸图标按钮；多个同时跑会分散注意力。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `label` | 文案 | text | 开始构建 | — | 文案 |
| `color` | 轨道色 | color | #ff8a3d | — | 轨道色 |
| `trailColor` | 尾迹色 | color | #5b6472 | — | 尾迹色 |
| `duration` | 一圈时长 | range | 4 | 1.5–10 s | 光轨跑完一圈的时间，4–6 秒比较从容。 |
| `thickness` | 描边粗细 | range | 1.5 | 0.5–4 px | 描边粗细 |
| `radius` | 圆角 | range | 18 | 0–40 px | 圆角 |
| `stars` | 星点数量 | range | 3 | 0–8 | 星点数量，3–5 个足够。 |
| `glow` | 外发光 | range | 4 | 0–20 px | 外发光 |

## 实现要点

边框用 SVG stroke-dasharray 画一段光轨并沿路径旋转，星点是额外的小圆。

## 给 AI 的调用说法

- “用动效库里「星轨描边」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-star-border`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/star-border.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

装饰；减少动态时静态描边。

## 已知限制

- 暂无额外限制。
