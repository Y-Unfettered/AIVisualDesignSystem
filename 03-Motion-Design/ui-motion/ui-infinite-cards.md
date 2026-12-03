# 无限卡片 · Infinite Moving Cards

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-infinite-cards`
- 工作台别名：`ui-infinite-cards`
- 口令别名：无限卡片、卡片循环、infinite cards、口碑滚动、自动横滑
- 类别：列表
- 触发：循环
- 来源：Aceternity UI（Aceternity License）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/lists.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 无限卡片

## 长什么样

一排卡片首尾相接横向循环，悬停暂停；适合口碑、日志、功能条。

一排卡片首尾相接向左匀速移动，卡片之间有小间隙，悬停时整排暂停。

## 什么时候用

用户评价、更新日志、功能条；4–8 张最佳。

## 什么时候别用

需要用户逐条阅读的长内容；卡片会被截断。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `items` | 卡片文案（一行一张） | textarea | 把重复的沟通变成一次点名
用现成的动效，不再重新写一遍
参数写在契约里，AI 不用猜
每一条都能回放到同一帧 | — | 卡片文案（一行一张） |
| `direction` | 方向 | select | left | left / right | 方向 |
| `speed` | 速度档位 | select | slow | slow / normal / fast | 慢/正常/快三档，评价类内容建议慢。 |
| `pause` | 悬停暂停 | toggle | true | — | 悬停暂停 |

## 实现要点

复制一份列表拼在尾部，CSS 动画 translateX(-50%) 线性循环；悬停暂停。

## 给 AI 的调用说法

- “用动效库里「无限卡片」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-infinite-cards`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/infinite-cards.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

悬停暂停；减少动态时改为横向滚动容器。

## 已知限制

- 暂无额外限制。
