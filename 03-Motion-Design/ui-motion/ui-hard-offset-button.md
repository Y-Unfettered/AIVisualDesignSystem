# 硬偏移按钮 · Hard Offset Button

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-hard-offset-button`
- 工作台别名：`ui-hard-offset-button`
- 口令别名：硬偏移按钮、实心阴影按钮、hard offset、赛博按钮、按下感
- 类别：卡片与按钮
- 触发：悬停 / 按下
- 来源：CYBR//UI（MIT）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 硬偏移按钮

## 长什么样

悬停时按钮整体右下位移、实心阴影消失，像被按进纸面；工业/赛博风。

亮橙底、黑色文字、4px 实心黑阴影；悬停时整体右下位移 4px 并去掉阴影，像被按进纸面。

## 什么时候用

工业/赛博风 CTA、终端风工具按钮。

## 什么时候别用

柔和的 SaaS 界面；硬阴影会显得突兀。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `label` | 文案 | text | 立即执行 | — | 文案 |
| `size` | 字号 | range | 17 | 12–24 px | 字号，14–18px 比较像终端按钮。 |

## 实现要点

按钮带实心 box-shadow，hover 时 translate(4px,4px) 并移除阴影，active 再深一格。

## 给 AI 的调用说法

- “用动效库里「硬偏移按钮」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-hard-offset-button`，速度慢一点，字号 17。”
- 需要精确参数时，直接读 `data/manifests/internal/hard-offset-button.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

焦点可见；减少动态时只改颜色。

## 已知限制

- 暂无额外限制。
