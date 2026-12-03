# 光泽掠过 · Glare Hover

> AI署名: 豆包 | 2026-12-03 | UI 动效条目文档（由 gen-ui-motion 生成，参数取自 effects-data.ts）

- 资产 ID：`motion.ui-glare-hover`
- 工作台别名：`ui-glare-hover`
- 口令别名：光泽掠过、扫光卡片、glare hover、反光、高光扫过
- 类别：卡片与按钮
- 触发：悬停触发一次
- 来源：React Bits（MIT + Commons Clause）
- 代码位置：`07-Demos/asset-workbench/src/assets/ui-motion/cards.tsx`
- 工作台检索：动效库 → 「UI 动效」→ 光泽掠过

## 长什么样

悬停时一道斜向高光扫过卡片表面，像塑料或金属反光；只出现一次，不循环。

悬停时一道斜向白色高光从卡片左侧扫到右侧，约 0.8 秒完成，随后表面恢复干净。

## 什么时候用

会员卡、价格卡、实物感卡片；静态时保持干净。

## 什么时候别用

文本很多的卡片；光扫过会短暂降低对比。

## 参数

| key | 控件 | 类型 | 默认 | 范围/可选 | 说明 |
|---|---|---|---|---|---|
| `tag` | 角标 | text | Premium | — | 角标 |
| `title` | 标题 | text | 一道光扫过表面 | — | 标题 |
| `body` | 正文 | textarea | 适合按钮、价格卡、会员卡；只在悬停时出现一次，不循环打扰。 | — | 正文 |
| `glareColor` | 高光色 | color | #ffffff | — | 高光色 |
| `opacity` | 高光强度 | range | 0.35 | 0–1 | 高光强度，0.25–0.4 比较克制。 |
| `angle` | 扫光角度 | range | -30 | -80–80 ° | 光带倾斜角度，-30° 最像塑料反光。 |
| `glareSize` | 光带宽度 | range | 220 | 80–400 px | 光带宽度 |
| `duration` | 扫过时长 | range | 800 | 300–2000 ms | 扫过时长 |

## 实现要点

一个倾斜的半透明白色渐变层，悬停时从 -120% 平移到 120%，过渡 800ms。

## 给 AI 的调用说法

- “用动效库里「光泽掠过」，文案换成 ____，主色 `#ff8a3d`。”
- “用 `ui-glare-hover`，速度慢一点，字号 96。”
- 需要精确参数时，直接读 `data/manifests/internal/glare-hover.json` 的 `parameters.params`，只传要改的 key。

## 无障碍与降级

只做增强；减少动态时直接跳过。

## 已知限制

- 暂无额外限制。
