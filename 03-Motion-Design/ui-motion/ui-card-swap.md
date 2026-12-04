# 卡片堆叠交换 · Card Swap

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-card-swap`
- 工作台别名：`ui-card-swap`
- 口令别名：卡片堆叠、卡片交换、飞卡、堆叠卡片、card swap、换卡片
- 类别：卡片与按钮
- 触发：自动定时交换；可拖拽最上层飞出，或用方向键切换
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 卡片堆叠交换

## 长什么样

一组卡片斜向层叠成牌堆，定时把最上层送出、后排依次补位；可拖拽飞卡、悬停展开，带弹簧回弹与视差。

一组卡片斜向层叠成牌堆，后排按景深缩小压暗；最上定时向下飞出，后排依次弹簧补位，悬停时牌堆展开、指针带视差。

## 什么时候用

作品集、功能卡轮播、需要强调「一叠可翻内容」的首屏模块；深色底最有质感。

## 什么时候别用

信息密集的表单/表格区；需要用户逐张仔细阅读的长文内容（自动换牌会打断阅读）。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `width` | 卡片宽 | range | 420 | 240–640 px | 卡片宽 |
| `height` | 卡片高 | range | 280 | 160–420 px | 卡片高 |
| `cardDistance` | 横向错位 | range | 56 | 0–120 px | 横向错位 |
| `verticalDistance` | 纵向错位 | range | 66 | 0–140 px | 纵向错位 |
| `depth` | 景深 | range | 90 | 0–200 px | 景深 |
| `skewAmount` | 斜切角 | range | 6 | 0–14 ° | 斜切角 |
| `visibleCards` | 可见张数 | range | 3 | 2–5 | 可见张数受卡片总数限制，超过的张数排在队尾隐藏。 |
| `delay` | 交换间隔 | range | 3200 | 1000–8000 ms | 相邻两次自动交换的间隔，3200ms 左右观感最稳。 |
| `speed` | 动画速度 | range | 1 | 0.2–2 | 动画速度 |
| `bounce` | 回弹幅度 | range | 0.35 | 0–1 | 弹簧欠阻尼程度，0.35 有轻微过冲；0 是完全无回弹。 |
| `parallax` | 视差强度 | range | 0.5 | 0–1 | 指针移动时整个牌堆的视差偏移量，0.5 自然不晕。 |
| `hoverSpread` | 悬停展开 | range | 0.12 | 0–0.5 | 悬停时层叠间距放大的比例，0.1–0.2 之间像「摊牌」。 |
| `dim` | 后排压暗 | range | 0.5 | 0–1 | 后排卡片压暗程度，配合 depth 营造景深。 |
| `cardRadius` | 圆角 | range | 18 | 0–32 px | 圆角 |
| `autoplay` | 自动交换 | toggle | true | — | 自动交换 |
| `pauseOnHover` | 悬停暂停 | toggle | true | — | 悬停暂停 |
| `draggable` | 可拖拽 | toggle | true | — | 可拖拽 |

## 实现要点

自写弹簧积分器逐帧驱动 translate3d+rotate+skewY；换牌时最上层沿方向矢量飞出 clearance 距离后归入队尾。拖拽基于 pointer capture 采样速度，超过阈值按甩出方向飞走，否则弹回。

## 给 AI 的调用说法

- “用动效库里「卡片堆叠交换」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-card-swap`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/card-swap.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

容器 role=region 且可聚焦，方向键可切换；prefers-reduced-motion 时去掉回弹与视差，停在静态层叠。动画不改变文档流。

## 已知限制

- 组件容器必须给显式高度，否则舞台塌缩看不到卡片。
