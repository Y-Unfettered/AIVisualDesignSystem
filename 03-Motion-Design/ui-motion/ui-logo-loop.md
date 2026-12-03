# 无缝跑马灯 · Logo Loop

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-logo-loop`
- 工作台别名：`ui-logo-loop`
- 口令别名：无缝跑马灯、logo 墙、logo loop、客户 logo 滚动、循环滚动
- 类别：列表
- 触发：循环
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/lists.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 无缝跑马灯

## 长什么样

内容首尾相接循环滚动，两端渐隐；适合客户 logo、关键词带。

一排名称/logo 水平匀速滚动，两端用渐隐遮罩收口，看起来没有起点也没有终点。

## 什么时候用

客户 logo、合作伙伴、关键词带。

## 什么时候别用

需要点击的链接太多（移动中难点击）。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `items` | 条目（一行一个） | textarea | Cursor
Vercel
Linear
Raycast
Figma
Notion | — | 条目（一行一个） |
| `speed` | 速度 | range | 90 | 20–260 px/s | 每秒移动像素，80–120 比较稳。 |
| `direction` | 方向 | select | left | left / right | 方向 |
| `gap` | 间距 | range | 64 | 16–140 px | 间距 |
| `height` | 条目高度 | range | 30 | 16–64 px | 条目高度 |
| `pause` | 悬停暂停 | toggle | true | — | 悬停暂停 |

## 实现要点

双份列表 + translateX 动画，两端 mask 渐隐；速度按 px/s 计算。

## 给 AI 的调用说法

- “用动效库里「无缝跑马灯」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-logo-loop`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/logo-loop.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

悬停暂停；减少动态时静态换行。

## 已知限制

- 暂无额外限制。
