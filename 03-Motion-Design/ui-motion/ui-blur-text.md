# 模糊聚焦 · Blur Text

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-blur-text`
- 工作台别名：`ui-blur-text`
- 口令别名：模糊聚焦、对焦文字、blur text、从模糊变清楚
- 类别：文字
- 触发：进入视口或重播时播放一次
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/text.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 模糊聚焦

## 长什么样

按词或按字从模糊、位移状态收紧到清晰，像镜头对焦；适合副标题和段落开场。

每个词先以 12px 模糊和轻微位移出现，随后约 0.5 秒收紧到清晰，像镜头对焦。

## 什么时候用

副标题、段落开场、需要“正在生成”氛围但不想用打字机。

## 什么时候别用

需要立刻阅读的说明文字；模糊阶段会短暂降低可读性。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `text` | 文案 | textarea | 先模糊，再对准焦 | — | 文案 |
| `size` | 字号 | range | 104 | 40–170 px | 字号 |
| `effect` | 聚焦方式 | select | blur | blur / zoom / tilt / focus / drift | 聚焦方式 |
| `animateBy` | 拆分单位 | select | words | words / letters | 拆分单位 |
| `direction` | 来向 | select | top | top / bottom / left / right | 来向 |
| `delay` | 词间延迟 | range | 120 | 20–400 ms | 词间延迟 |
| `blur` | 起始模糊 | range | 12 | 0–30 px | 起始模糊半径，8–16px 之间比较像镜头。 |
| `distance` | 起始位移 | range | 24 | 0–80 px | 起始位移距离，越大越像从远处推近。 |
| `color` | 文字色 | color | #f2f4f7 | — | 文字色 |

## 实现要点

motion/react 逐词 stagger，同时改 opacity、filter: blur() 与 translate；`animateBy` 可切换按字。

## 给 AI 的调用说法

- “用动效库里「模糊聚焦」，文案换成 ____，主色 `#f2f4f7`。”
- “用 `ui-blur-text`，速度慢一点，字号 104。”
- 需要精确参数时，直接读 `data/manifests/internal/blur-text.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

最终状态为完全清晰的文本；减少动态时直接显示清晰态。

## 已知限制

- 暂无额外限制。
