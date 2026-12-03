# 滚动条 · Ticker Marquee

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-ticker-marquee`
- 工作台别名：`ui-ticker-marquee`
- 口令别名：滚动条、跑马灯、ticker、公告滚动、循环字幕
- 类别：列表
- 触发：循环，悬停暂停
- 来源：CYBR//UI（MIT）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/lists.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 滚动条

## 长什么样

横向循环滚动，条目之间用菱形分隔，悬停可暂停；用于公告与关键词带。

一行大字横向循环滚动，条目之间用菱形分隔，悬停时暂停；颜色在白色与强调色之间交替。

## 什么时候用

公告、活动信息、关键词带。

## 什么时候别用

长句（滚动时读不完）；需要精确点击的内容。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `items` | 条目（一行一个） | textarea | AI 视觉资源库
动效可回放
参数可调
复制即用 | — | 条目（一行一个） |
| `duration` | 一圈时长 | range | 26 | 6–60 s | 跑完一轮的秒数，20–30 秒读起来不慌。 |
| `size` | 字号 | range | 30 | 16–52 px | 字号 |
| `reverse` | 反向滚动 | toggle | false | — | 反向滚动 |

## 实现要点

两份列表并排，translateX 动画；条目之间插入菱形分隔符。

## 给 AI 的调用说法

- “用动效库里「滚动条」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-ticker-marquee`，速度慢一点，字号 30。”
- 需要精确参数时，直接读 `data/manifests/internal/ticker-marquee.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

悬停暂停；减少动态时静态展示。

## 已知限制

- 暂无额外限制。
