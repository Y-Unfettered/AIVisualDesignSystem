# 磁吸按钮 · Magnet

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-magnet`
- 工作台别名：`ui-magnet`
- 口令别名：磁吸按钮、磁铁按钮、magnet、吸附按钮、跟手按钮
- 类别：卡片与按钮
- 触发：指针进入吸附范围
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 磁吸按钮

## 长什么样

指针进入按钮周边的引力场时，按钮向指针方向偏移并轻微倾斜，离开后弹回。

指针靠近按钮时，按钮向指针方向偏移最多几十像素并轻微倾斜，离开后弹回原位。

## 什么时候用

落地页主 CTA、作品集入口；适合强调“可点”。

## 什么时候别用

表单里的普通按钮（会误触）；小屏触控。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `label` | 按钮文案 | text | 靠近我 | — | 按钮文案 |
| `color` | 按钮底色 | color | #ff8a3d | — | 按钮底色 |
| `padding` | 吸附范围 | range | 110 | 20–240 px | 按钮周围多大的隐形区域会触发吸附。 |
| `strength` | 磁力强度 | range | 0.45 | 0.05–1 | 跟随强度，0.3–0.5 不会太晃。 |
| `maxOffset` | 最大位移 | range | 44 | 4–80 px | 最大位移 |
| `tilt` | 倾斜角度 | range | 10 | 0–30 ° | 倾斜角度 |
| `scale` | 悬停缩放 | range | 1.06 | 1–1.2 | 悬停缩放 |
| `axis` | 吸附轴 | select | both | both / x / y | 吸附轴 |

## 实现要点

监听指针位置，按距离衰减计算 translate 与 rotate，spring 回位。

## 给 AI 的调用说法

- “用动效库里「磁吸按钮」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-magnet`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/magnet.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

键盘聚焦时保持原位；减少动态时关闭吸附。

## 已知限制

- 暂无额外限制。
