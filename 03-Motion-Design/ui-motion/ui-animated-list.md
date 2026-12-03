# 列表逐条进入 · Animated List

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-animated-list`
- 工作台别名：`ui-animated-list`
- 口令别名：列表逐条进入、列表弹入、animated list、条目动画、消息列表
- 类别：列表
- 触发：进场 + 悬停 / 方向键
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/lists.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 列表逐条进入

## 长什么样

条目依次弹入，悬停或方向键切换时高亮当前项，上下有渐隐遮罩。

条目按 70ms 间隔依次弹入，当前项有一块高亮底板；上下有渐隐遮罩，方向键可切换。

## 什么时候用

通知中心、功能清单、步骤列表。

## 什么时候别用

超过 12 条（等待时间长）。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `items` | 条目（一行一个） | textarea | 聚光卡片
流光文字
磁吸按钮
无缝跑马灯 | — | 条目（一行一个） |
| `animation` | 进场方式 | select | pop | pop / slide / fade | 进场方式 |
| `stagger` | 条目间隔 | range | 70 | 20–200 ms | 条目之间的间隔，60–80ms 比较轻快。 |
| `selectOnHover` | 悬停即选中 | toggle | true | — | 悬停即选中 |

## 实现要点

每条按 stagger 依次 pop/slide/fade，选中项用 layout 动画移动到高亮位置。

## 给 AI 的调用说法

- “用动效库里「列表逐条进入」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-animated-list`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/animated-list.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

方向键可切换；减少动态时直接显示。

## 已知限制

- 暂无额外限制。
